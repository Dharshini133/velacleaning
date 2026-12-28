import ServiceCatalogPage from '../components/ServiceCatalogPage';
import { KITCHEN_CATEGORIES, KITCHEN_SERVICES } from '../data/services';

export default function KitchenCleaning({ hideNavbar = false }) {
  return (
    <ServiceCatalogPage
      hideNavbar={hideNavbar}
      eyebrow="VELA KITCHEN CARE"
      title="Kitchen Deep Cleaning"
      tagline="Grease-free chimneys, sanitized countertops, and spotless appliances tailored for everyday Indian kitchens."
      categories={KITCHEN_CATEGORIES}
      services={KITCHEN_SERVICES}
      storageKey="vc_kitchen_cart"
      pagePath="/kitchen"
      customerReturnPath="/customer/kitchen"
      emptyCartNote="Add kitchen cleaning services from the list to build your booking."
      memberNote="Get flat 10% off on every kitchen service in your cart."
    />
  );
}
