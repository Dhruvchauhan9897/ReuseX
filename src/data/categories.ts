export interface CategoryField {
  key: string;
  label: string;
  placeholder: string;
}

export interface MarketplaceCategory {
  id: string;
  name: string;
  subcategories: string[];
  safetyCritical?: boolean;
  safetyNote?: string;
  fields: CategoryField[];
}

export const MARKETPLACE_CATEGORIES: MarketplaceCategory[] = [
  {
    id: 'clothes_fashion',
    name: 'Clothes and Fashion',
    subcategories: ['Outerwear & Denim', 'Footwear', 'Ethnic Wear', 'Bags & Accessories', 'Formalwear'],
    fields: [
      { key: 'size', label: 'Size', placeholder: 'e.g. M / EU 42' },
      { key: 'material', label: 'Fabric / Material', placeholder: 'e.g. 100% Selvedge Cotton' },
      { key: 'washCare', label: 'Care History', placeholder: 'e.g. Dry cleaned before listing' },
    ],
  },
  {
    id: 'motorcycles_scooters',
    name: 'Motorcycles and Scooters',
    subcategories: ['Commuter Motorcycles', 'Electric Scooters', 'Touring Bikes', 'Vintage Two-Wheelers'],
    safetyCritical: true,
    safetyNote: 'Registration papers (RC), chassis check, and brake inspection disclosures are required.',
    fields: [
      { key: 'engineCc', label: 'Engine / Motor Spec', placeholder: 'e.g. 150cc or 3.2 kWh' },
      { key: 'odometer', label: 'Odometer Reading', placeholder: 'e.g. 14,200 km' },
      { key: 'registrationYear', label: 'Registration Year', placeholder: 'e.g. 2021' },
    ],
  },
  {
    id: 'bicycles',
    name: 'Bicycles',
    subcategories: ['Road & Commuter', 'Mountain Bikes (MTB)', 'Hybrid & Gravel', 'Electric Bicycles', 'Kids Cycles'],
    fields: [
      { key: 'frameSize', label: 'Frame Size & Material', placeholder: 'e.g. 54cm Chromoly Steel' },
      { key: 'wheelSize', label: 'Wheel Diameter', placeholder: 'e.g. 700c / 29"' },
      { key: 'drivetrain', label: 'Gears / Drivetrain', placeholder: 'e.g. Shimano 105 11-speed' },
    ],
  },
  {
    id: 'vehicle_spare_parts',
    name: 'Vehicle Spare Parts',
    subcategories: ['Brakes & Suspension', 'Lights & Electricals', 'Mirrors & Body Panels', 'Alloy Wheels & Tyres'],
    safetyCritical: true,
    safetyNote: 'Safety-critical OEM part number and structural integrity disclosure required.',
    fields: [
      { key: 'partNumber', label: 'OEM Part Number', placeholder: 'e.g. BOSCH-0986479' },
      { key: 'compatibility', label: 'Vehicle Compatibility', placeholder: 'e.g. Honda CB350 / 2020-2024' },
    ],
  },
  {
    id: 'mobile_phones',
    name: 'Mobile Phones and Accessories',
    subcategories: ['Smartphones', 'Tablets', 'Smartwatches', 'Chargers & Audio'],
    fields: [
      { key: 'storage', label: 'Storage & RAM', placeholder: 'e.g. 256GB / 8GB' },
      { key: 'batteryHealth', label: 'Battery Health', placeholder: 'e.g. 89%' },
      { key: 'imeiVerified', label: 'SIM / Carrier Lock', placeholder: 'e.g. Unlocked Dual-SIM' },
    ],
  },
  {
    id: 'laptops_computers',
    name: 'Laptops and Computers',
    subcategories: ['Ultrabooks', 'Workstations', 'Desktops & Monitors', 'PC Components', 'Networking'],
    fields: [
      { key: 'processor', label: 'Processor', placeholder: 'e.g. Apple M2 / Ryzen 7' },
      { key: 'ramStorage', label: 'RAM & SSD', placeholder: 'e.g. 16GB RAM / 512GB NVMe' },
      { key: 'batteryCycles', label: 'Battery Cycle Count', placeholder: 'e.g. 112 cycles' },
    ],
  },
  {
    id: 'electronics_gadgets',
    name: 'Electronics and Gadgets',
    subcategories: ['Audio & Turntables', 'Cameras & Lenses', 'Gaming Consoles', 'E-Readers & Drones'],
    fields: [
      { key: 'powerSpec', label: 'Voltage / Input', placeholder: 'e.g. 220-240V AC' },
      { key: 'serialPrefix', label: 'Serial Verification', placeholder: 'e.g. SN-2022-XXXX' },
    ],
  },
  {
    id: 'home_appliances',
    name: 'Home Appliances',
    subcategories: ['Air Purifiers', 'Washing Machines', 'Vacuum Cleaners', 'Water Purifiers', 'Microwaves'],
    fields: [
      { key: 'capacity', label: 'Capacity / Rating', placeholder: 'e.g. 7 kg / 5-Star Inverter' },
      { key: 'wattage', label: 'Power Rating', placeholder: 'e.g. 1200W' },
    ],
  },
  {
    id: 'furniture_decor',
    name: 'Furniture and Home Decor',
    subcategories: ['Desks & Ergonomic Chairs', 'Sofas & Loungers', 'Solid Wood Tables', 'Lighting & Lamps'],
    fields: [
      { key: 'dimensions', label: 'Dimensions (L x W x H)', placeholder: 'e.g. 150 x 75 x 74 cm' },
      { key: 'woodOrFinish', label: 'Primary Material', placeholder: 'e.g. Solid Teak & Brass' },
    ],
  },
  {
    id: 'industrial_machines',
    name: 'Industrial Machines and Equipment',
    subcategories: ['CNC & Milling', 'Compressors', 'Commercial Kitchen', 'Packaging & Motors'],
    safetyCritical: true,
    safetyNote: 'Electrical safety certification and load-test history required before listing.',
    fields: [
      { key: 'phase', label: 'Power Phase', placeholder: 'e.g. 3-Phase 415V' },
      { key: 'operatingHours', label: 'Operating Hours', placeholder: 'e.g. 1,450 hrs' },
    ],
  },
  {
    id: 'tools_hardware',
    name: 'Tools and Hardware',
    subcategories: ['Cordless Power Tools', 'Hand Tools', 'Measuring & Multimeters', 'Woodworking'],
    fields: [
      { key: 'chuckOrSize', label: 'Tool Spec', placeholder: 'e.g. 18V Brushless 13mm' },
      { key: 'batteriesIncluded', label: 'Battery Packs', placeholder: 'e.g. 2x 5.0Ah Li-ion' },
    ],
  },
  {
    id: 'books_stationery',
    name: 'Books and Stationery',
    subcategories: ['Academic & Engineering', 'Literature & Design', 'Fountain Pens & Drafting'],
    fields: [
      { key: 'isbnOrEdition', label: 'ISBN / Edition', placeholder: 'e.g. 4th Edition Hardcover' },
      { key: 'markings', label: 'Page Condition', placeholder: 'e.g. Clean, no highlights' },
    ],
  },
  {
    id: 'sports_fitness',
    name: 'Sports and Fitness Equipment',
    subcategories: ['Home Gym & Weights', 'Racquets & Cricket', 'Camping & Trekking', 'Yoga & Cardio'],
    fields: [
      { key: 'weightOrSize', label: 'Weight / Grip Size', placeholder: 'e.g. 24kg Adjustable Pair' },
    ],
  },
  {
    id: 'toys_baby',
    name: 'Toys and Baby Products',
    subcategories: ['Strollers & Car Seats', 'Wooden Educational Toys', 'Cribs & High Chairs'],
    safetyCritical: true,
    safetyNote: 'Safety recall check and non-toxic sanitization confirmation required.',
    fields: [
      { key: 'ageGroup', label: 'Recommended Age', placeholder: 'e.g. 6–36 months' },
      { key: 'sanitized', label: 'Sanitization', placeholder: 'e.g. Steam-cleaned fabric' },
    ],
  },
  {
    id: 'kitchen_household',
    name: 'Kitchen and Household Items',
    subcategories: ['Espresso & Coffee', 'Cast Iron Cookware', 'Blenders & Mixers', 'Storage'],
    fields: [
      { key: 'material', label: 'Material', placeholder: 'e.g. 304 Stainless Steel & Walnut' },
      { key: 'pressureOrCapacity', label: 'Capacity / Pressure', placeholder: 'e.g. 15 Bar / 1.2L Boiler' },
    ],
  },
  {
    id: 'other_reusable',
    name: 'Other Legally Permitted Reusable Products',
    subcategories: ['Musical Instruments', 'Art Supplies', 'Garden & Solar'],
    fields: [
      { key: 'specSummary', label: 'Key Specification', placeholder: 'e.g. Acoustic Spruce Top' },
    ],
  },
];

export const PRODUCT_CONDITIONS = [
  'New',
  'Like New',
  'Used',
  'Damaged',
  'For Parts',
  'Refurbished',
] as const;

export const WORKING_STATUSES = [
  'Fully Working',
  'Partially Working',
  'Not Working',
  'Not Applicable',
] as const;
