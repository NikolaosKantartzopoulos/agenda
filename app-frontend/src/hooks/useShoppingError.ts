import useApiError from '@/hooks/useApiError';
import { mapShoppingError, type ShoppingUiError } from '@/lib/errors/shoppingErrors';

export default function useShoppingError() {
    return useApiError<ShoppingUiError>(mapShoppingError);
}
