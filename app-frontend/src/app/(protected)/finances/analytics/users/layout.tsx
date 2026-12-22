import FinancesInsightsNav from '../../_components/FinancesInsightsNav';

export default function AnalyticsUsersLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesInsightsNav />
            {children}
        </>
    );
}
