import FinancesInsightsNav from '../../_components/FinancesInsightsNav';

export default function YearlyComparisonsLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesInsightsNav />
            {children}
        </>
    );
}
