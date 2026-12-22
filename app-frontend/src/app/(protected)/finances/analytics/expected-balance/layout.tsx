import FinancesInsightsNav from '../../_components/FinancesInsightsNav';

export default function ExpectedBalanceLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesInsightsNav />
            {children}
        </>
    );
}
