import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { IntersectionDetail } from './App';

jest.mock('firebase/firestore', () => ({
  ...jest.requireActual('firebase/firestore'),
  doc: jest.fn(),
  onSnapshot: jest.fn(),
  updateDoc: jest.fn(),
}));

class FakeMap {
  constructor(element, options) { this.center = options.center; }
  getCenter() { return { toJSON: () => this.center }; }
  panTo(position) { this.center = position; }
  setZoom() {}
  setMapTypeId() {}
  addListener() {}
}
class FakeMarker {
  constructor(options) { this.position = options.position; }
  setPosition(position) { this.position = position; }
  setMap() {}
  addListener() {}
}

const renderDetail = async () => {
  const onBack = jest.fn();
  const backRequestRef = { current: null };
  doc.mockReturnValue({ path: 'test-intersection' });
  onSnapshot.mockImplementation((reference, options, callback) => {
    callback({ exists: () => true, metadata: { hasPendingWrites: false }, data: () => ({ location: { lat: 37.5665, lng: 126.978 }, mapIcons: {}, phases: [{ movements: [], times: [] }, { movements: [], times: [] }], directions: ['SB', 'NB', 'EB', 'WB'] }) });
    return () => {};
  });
  const view = render(<IntersectionDetail intersection={{ id: 'test-intersection', name: '시험 교차로', number: 1 }} db={{}} userId="test-user" appId="test-app" projectId="test-project" onBack={onBack} backRequestRef={backRequestRef} vibrationEnabled={false} soundEnabled={false} />);
  await waitFor(() => expect(backRequestRef.current).toEqual(expect.any(Function)));
  return { ...view, onBack, backRequestRef };
};

let originalGoogle;
beforeEach(() => {
  originalGoogle = window.google;
  window.google = { maps: { Map: FakeMap, Marker: FakeMarker, SymbolPath: { CIRCLE: 'circle' } } };
  localStorage.clear();
  jest.clearAllMocks();
});
afterEach(() => {
  document.querySelectorAll('.glass-backdrop, .app-toast').forEach(element => element.remove());
  window.google = originalGoogle;
});

test('an edge swipe with unsaved changes asks to save instead of leaving silently', async () => {
  const { onBack, backRequestRef, unmount } = await renderDetail();
  fireEvent.change(screen.getByPlaceholderText('현장 특이사항'), { target: { value: '미저장 메모' } });
  act(() => backRequestRef.current({ source: 'swipe' }));
  expect(onBack).not.toHaveBeenCalled();
  expect(screen.getByText('변경사항을 저장하고 목록으로 돌아갈까요?')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '취소' }));
  expect(onBack).not.toHaveBeenCalled();
  unmount();
});

test('an edge swipe never leaves while a phase is being measured', async () => {
  const { onBack, backRequestRef, unmount } = await renderDetail();
  fireEvent.click(screen.getByRole('button', { name: /측정 시작/ }));
  act(() => backRequestRef.current({ source: 'swipe' }));
  expect(onBack).not.toHaveBeenCalled();
  expect(screen.getByRole('region', { name: '현시 측정' })).toBeInTheDocument();
  expect(screen.queryByText('변경사항을 저장하고 목록으로 돌아갈까요?')).not.toBeInTheDocument();
  unmount();
});

test('the back button asks before discarding an in-progress measurement', async () => {
  const { onBack, unmount } = await renderDetail();
  fireEvent.click(screen.getByRole('button', { name: /측정 시작/ }));
  fireEvent.click(screen.getByRole('button', { name: /목록으로/ }));
  expect(onBack).not.toHaveBeenCalled();
  expect(screen.getByText(/측정 중입니다/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: '취소' }));
  expect(onBack).not.toHaveBeenCalled();
  expect(screen.getByRole('region', { name: '현시 측정' })).toBeInTheDocument();
  unmount();
});

test('save and leave goes back right after the local save without waiting for the server', async () => {
  let resolveServer;
  updateDoc.mockImplementation(() => new Promise(resolve => { resolveServer = resolve; }));
  const { onBack, backRequestRef, unmount } = await renderDetail();
  fireEvent.change(screen.getByPlaceholderText('현장 특이사항'), { target: { value: '저장할 메모' } });
  act(() => backRequestRef.current({ source: 'button' }));
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: '저장' })); });
  expect(updateDoc).toHaveBeenCalledWith({ path: 'test-intersection' }, expect.objectContaining({ memo: '저장할 메모' }));
  expect(onBack).toHaveBeenCalledTimes(1);
  await act(async () => { resolveServer(); });
  await waitFor(() => expect(document.querySelector('.app-toast')?.textContent).toBe('저장했습니다.'));
  unmount();
});
