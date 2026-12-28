import ServiceCatalogPage from '../components/ServiceCatalogPage';
import { BATHROOM_CATEGORIES, BATHROOM_SERVICES } from '../data/services';

export default function BathroomCleaning({ hideNavbar = false }) {
  return (
    <ServiceCatalogPage
      hideNavbar={hideNavbar}
      eyebrow="VELA BATHROOM CARE"
      title="Bathroom Deep Cleaning"
      tagline="Hard-water stain removal, sparkling chrome fittings, and hygienic tile sanitization for fresh, germ-free bathrooms."
      categories={BATHROOM_CATEGORIES}
      services={BATHROOM_SERVICES}
      storageKey="vc_bathroom_cart"
      pagePath="/bathroom"
      customerReturnPath="/customer/bathroom"
      emptyCartNote="Add bathroom cleaning services from the list to build your booking."
      memberNote="Get flat 10% off on every bathroom service in your cart."
    />
  );
}
