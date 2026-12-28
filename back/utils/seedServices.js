require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const Service = require('../models/Service');

// [name, startingPrice (INR), duration]
const catalog = {
  cleaning: {
    'Home Cleaning': [['Full Home Cleaning', 1999, '4-6 hrs'], ['Living Room Cleaning', 599, '1-2 hrs'], ['Bedroom Cleaning', 499, '1-2 hrs'], ['Floor Cleaning', 699, '2 hrs'], ['Dust Removal', 599, '2 hrs'], ['Deep Home Cleaning', 3499, '6-8 hrs']],
    'Kitchen Cleaning': [['Kitchen Deep Cleaning', 1299, '3-4 hrs'], ['Chimney Cleaning', 699, '1-2 hrs'], ['Stove Cleaning', 399, '1 hr'], ['Cabinet Cleaning', 799, '2 hrs'], ['Sink Cleaning', 299, '45 mins'], ['Kitchen Floor Cleaning', 449, '1 hr']],
    'Bathroom Cleaning': [['Bathroom Deep Cleaning', 599, '1-2 hrs'], ['Toilet Cleaning', 299, '45 mins'], ['Tile Cleaning', 499, '1-2 hrs'], ['Shower Cleaning', 349, '1 hr'], ['Wash Basin Cleaning', 249, '30 mins'], ['Bathroom Sanitization', 449, '1 hr']],
    'Furniture Cleaning': [['Sofa Cleaning', 699, '2-3 hrs'], ['Mattress Cleaning', 599, '1-2 hrs'], ['Carpet Cleaning', 799, '2-3 hrs'], ['Chair Cleaning', 199, '30 mins'], ['Curtain Cleaning', 499, '1-2 hrs']],
    'Other Cleaning': [['Window Cleaning', 399, '1-2 hrs'], ['Glass Cleaning', 349, '1-2 hrs'], ['Outdoor Cleaning', 899, '2-3 hrs'], ['Balcony Cleaning', 449, '1 hr'], ['Water Tank Cleaning', 999, '2-3 hrs'], ['Drain Cleaning', 499, '1-2 hrs'], ['Move-In Cleaning', 2499, '5-6 hrs'], ['Move-Out Cleaning', 2499, '5-6 hrs']],
  },
  maintenance: {
    'Painting and Upgrade': [['Wall Painting', 1499, '1 day'], ['Full Home Painting', 14999, '3-5 days'], ['Exterior Painting', 9999, '2-4 days'], ['Waterproof Painting', 4999, '1-2 days'], ['Wood Polishing', 1999, '1 day'], ['Furniture Polishing', 1499, '1 day'], ['Tile Grout and Sealant', 999, '3-4 hrs']],
    'Plumbing Services': [['Tap Repair', 199, '30-60 mins'], ['Pipe Leakage', 349, '1-2 hrs'], ['Bathroom Plumbing', 599, '2-3 hrs'], ['Kitchen Plumbing', 499, '1-2 hrs'], ['Drainage Repair', 599, '2 hrs'], ['Water Motor Repair', 699, '2 hrs']],
    'Electrical Services': [['Fan Installation', 249, '45 mins'], ['Light Installation', 199, '30 mins'], ['Switchboard Repair', 299, '1 hr'], ['Wiring Repair', 799, '2-4 hrs'], ['Electrical Inspection', 499, '1-2 hrs'], ['Inverter Maintenance', 599, '1-2 hrs']],
    'Carpentry Services': [['Door Repair', 399, '1-2 hrs'], ['Window Repair', 399, '1-2 hrs'], ['Furniture Repair', 499, '1-3 hrs'], ['Cabinet Installation', 999, '3-4 hrs'], ['Bed Repair', 499, '1-2 hrs'], ['Table Repair', 349, '1-2 hrs']],
    'Additional Maintenance': [['Roof Maintenance', 2499, '1 day'], ['Waterproofing', 3999, '1-2 days'], ['Appliance Maintenance', 499, '1-2 hrs'], ['Garden Maintenance', 799, '2-3 hrs'], ['Property Inspection', 999, '2-3 hrs'], ['General Repairs', 299, '1-2 hrs']],
  },
};

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  let added = 0;
  for (const [type, subs] of Object.entries(catalog)) {
    for (const [subCategory, items] of Object.entries(subs)) {
      for (const [name, startingPrice, duration] of items) {
        const exists = await Service.findOne({ name });
        if (exists) continue; // never overwrite edits made by the owner
        await Service.create({
          name, type, subCategory, startingPrice, duration,
          description: `Professional ${name.toLowerCase()} by trained and verified experts.`,
          details: type === 'cleaning'
            ? ['Trained and verified staff', 'Eco-friendly cleaning materials', 'Equipment brought by our team']
            : ['Experienced technicians', 'Final price confirmed after inspection', 'Service warranty on workmanship'],
        });
        added++;
      }
    }
  }
  console.log(`Services seeded. New services added: ${added}`);
  await mongoose.disconnect();
})();