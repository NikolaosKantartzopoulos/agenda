import FinancesBudgetNav from '../_components/FinancesBudgetNav';

export default function YearlyBudgetLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesBudgetNav />
            {children}
        </>
    );
}
