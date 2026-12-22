import FinancesInsightsNav from '../_components/FinancesInsightsNav';

export default function YearVsMonthLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesInsightsNav />
            {children}
        </>
    );
}
