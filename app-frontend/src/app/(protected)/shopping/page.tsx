'use client';

import ShoppingMainContent from './_components/ShoppingMainContent';
import { useShoppingMainPage } from './_hooks/useShoppingMainPage';

export default function ShoppingMainPage() {
    const page = useShoppingMainPage();
    return <ShoppingMainContent {...page} />;
}
