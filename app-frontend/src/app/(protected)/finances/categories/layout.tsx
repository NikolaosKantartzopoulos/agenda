import FinancesSetupNav from '../_components/FinancesSetupNav';

export default function CategoriesLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <FinancesSetupNav />
            {children}
        </>
    );
}
