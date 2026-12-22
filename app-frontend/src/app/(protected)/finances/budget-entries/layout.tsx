import FinancesSetupNav from '../_components/FinancesSetupNav';

export default function BudgetEntriesLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesSetupNav />
            {children}
        </>
    );
}
