import Toast from 'react-native-toast-message';

type ToastParams = {
  type: 'success' | 'error' | 'info';
  text1: string;
  text2?: string;
  visibilityTime?: number;
};

type ShowOptions = {
  position?: 'top' | 'bottom';
};

const DEFAULT_OPTIONS: ShowOptions = {position: 'bottom'};

export const useToast = () => {
  const show = (
    params: ToastParams,
    options: ShowOptions = DEFAULT_OPTIONS,
  ) => {
    Toast.show({
      ...params,
      position: options.position ?? DEFAULT_OPTIONS.position,
    });
  };

  return {
    show,
  };
};
