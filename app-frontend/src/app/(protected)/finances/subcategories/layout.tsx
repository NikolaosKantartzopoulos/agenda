import FinancesSetupNav from '../_components/FinancesSetupNav';

export default function SubcategoriesLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesSetupNav />
            {children}
        </>
    );
}
