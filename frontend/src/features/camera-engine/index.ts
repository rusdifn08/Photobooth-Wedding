export { type CaptureFrameOptions, captureFrameToBlob } from './lib/captureFrame.ts';
export { mediaStreamManager } from './lib/mediaStreamManager.ts';
export { attachRemoteClickerListener } from './lib/remoteClickerListener.ts';
export {
  createSyntheticStudioStream,
  type SyntheticStudioStreamHandle,
} from './lib/syntheticStudioStream.ts';
export {
  type CameraDeviceOption,
  type CameraStatus,
  type CameraStoreState,
  useCameraStore,
} from './model/cameraStore.ts';
export {
  CameraControlsBar,
  type CameraControlsBarProps,
} from './ui/CameraControlsBar.tsx';
