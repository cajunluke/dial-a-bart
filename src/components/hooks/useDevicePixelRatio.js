import { useSyncExternalStore } from 'react';

const subscribe = callback => {
  let query;

  const onChange = () => {
    listen();
    callback();
  };

  const listen = () => {
    query?.removeEventListener('change', onChange);
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener('change', onChange);
  };

  listen();
  return () => query.removeEventListener('change', onChange);
};

const getSnapshot = () => window.devicePixelRatio;

export function useDevicePixelRatio() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
