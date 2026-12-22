import FinancesBudgetNav from '../_components/FinancesBudgetNav';

export default function TreasuryLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesBudgetNav />
            {children}
        </>
    );
}
