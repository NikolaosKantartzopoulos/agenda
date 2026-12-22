import useApiError from "@/hooks/useApiError";
import { mapFinancesError, type FinancesUiError } from "@/lib/errors/financesErrors";

export default function useFinancesError() {
    return useApiError<FinancesUiError>(mapFinancesError);
}
