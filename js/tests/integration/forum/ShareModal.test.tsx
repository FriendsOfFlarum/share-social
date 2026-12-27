import mq from 'mithril-query';
import { jest } from '@jest/globals';
import ShareModal from '../../../src/forum/components/ShareModal';
import { bootForum, configure, makeDiscussion, resetNavigator, settle, stubNavigator } from './helpers';

beforeAll(bootForum);
beforeEach(() => configure({ networks: ['facebook'] }));
afterEach(() => {
  jest.useRealTimers();
  resetNavigator();
});

function render() {
  return mq(ShareModal, {
    networks: ['facebook'],
    discussion: makeDiscussion(),
    animateShow: (done: () => void) => done(),
    animateHide: () => {},
    state: { modal: {} },
  } as any);
}

const copy = '.ShareUrl .Button';

it('is not a form, so Enter cannot submit it', () => {
  expect(render()).not.toHaveElement('form');
});

it('shows the address in a labelled field that cannot be edited', () => {
  const field = render().first('.ShareUrl input') as HTMLInputElement;

  expect(field.value).toBe('https://example.com/d/1-hello');
  expect(field.readOnly).toBe(true);
  expect(field.getAttribute('aria-label')).toBeTruthy();
});

it('leaves the field out when plain copy is off', () => {
  configure({ networks: ['facebook'], plainCopy: false });

  expect(render()).not.toHaveElement('.ShareUrl');
});

it('confirms the copy, for three seconds after the last click', async () => {
  const writeText = jest.fn(() => Promise.resolve());
  stubNavigator('clipboard', { writeText });
  const output = render();

  expect(output).toHaveElement(`${copy} .fa-copy`);

  jest.useFakeTimers();
  output.click(copy);
  await jest.advanceTimersByTimeAsync(2000);
  output.click(copy);
  await jest.advanceTimersByTimeAsync(2000);
  output.redraw();

  expect(writeText).toHaveBeenCalledWith('https://example.com/d/1-hello');
  expect(output).toHaveElement(`${copy} .fa-check`);
  expect(output).not.toHaveElement(`${copy} .fa-copy`);
  expect((output.first('.ShareUrl [role=status]') as HTMLElement).textContent).toBeTruthy();

  await jest.advanceTimersByTimeAsync(1000);
  output.redraw();

  expect(output).toHaveElement(`${copy} .fa-copy`);
  expect(output).not.toHaveElement(`${copy} .fa-check`);
});

it.each([
  ['refuses', { writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')) }],
  ['has no clipboard', undefined],
])('says so when the browser %s', async (_, clipboard) => {
  stubNavigator('clipboard', clipboard);
  const output = render();

  output.click(copy);
  await settle();
  output.redraw();

  expect(output).toHaveElement('.Modal-body .Alert--error[role=alert]');
  expect(output).not.toHaveElement(`${copy} .fa-check`);
});

it('clears an earlier failure once a copy works', async () => {
  stubNavigator('clipboard', undefined);
  const output = render();
  output.click(copy);
  await settle();

  stubNavigator('clipboard', { writeText: () => Promise.resolve() });
  output.click(copy);
  await settle();
  output.redraw();

  expect(output).not.toHaveElement('.Alert--error');
});
