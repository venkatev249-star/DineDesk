import { count } from "drizzle-orm";
import { getDb } from "./db.js";
import {
  menuItems,
  orderItems,
  orders,
  reservations,
  users,
} from "../shared/schema.js";
import { hashPassword } from "./auth.js";

const DEFAULT_MENU_CATALOG = [
  {
    name: "Hokkaido Sea Scallops",
    slug: "hokkaido-sea-scallops",
    category: "Tasting Plates",
    description:
      "Pan-seared diver scallops resting in delicate saffron-champagne velouté, crowned with Kaluga caviar and wild sea fennel.",
    tastingNotes:
      "Silky caramelized shellfish sweetness balanced by bright citrus velouté and briny caviar finish.",
    pairingSuggestion: "2016 Krug Grande Cuvée or Botanical Blanc Spritz",
    allergens: "Shellfish, Dairy",
    priceCents: 3400,
    imageUrl: "/images/dish-scallops.jpg",
    dietaryLabels: ["Gluten-Free", "Signature"],
    prepTimeMinutes: 14,
    featured: true,
    available: true,
  },
  {
    name: "Heirloom Burrata & Black Fig",
    slug: "heirloom-burrata-black-fig",
    category: "Tasting Plates",
    description:
      "Pugliese burrata with blistered black mission figs, 25-year aged Modena balsamic, crushed Bronte pistachios, and basil oil.",
    tastingNotes:
      "Creamy artisan curd contrasted with caramelized orchard fruit, nutty crunch, and herbal olive press.",
    pairingSuggestion: "Gavi di Gavi La Scolca or Smoked Fig Negroni",
    allergens: "Dairy, Tree Nuts",
    priceCents: 2600,
    imageUrl: "/images/dish-burrata.jpg",
    dietaryLabels: ["Vegetarian", "Gluten-Free"],
    prepTimeMinutes: 10,
    featured: true,
    available: true,
  },
  {
    name: "Hand-Cut A5 Wagyu Tartare",
    slug: "hand-cut-a5-wagyu-tartare",
    category: "Tasting Plates",
    description:
      "Miyazaki Wagyu tenderloin finely diced to order with cured quail egg confit, shaved Périgord black truffle, and buckwheat crisp.",
    tastingNotes:
      "Rich marbled umami brightened by fermented shallot, mustard seed, and crisp toasted buckwheat.",
    pairingSuggestion: "2018 Gevrey-Chambertin Vieilles Vignes",
    allergens: "Egg",
    priceCents: 3800,
    imageUrl: "/images/dish-tartare.jpg",
    dietaryLabels: ["Chef's Pick"],
    prepTimeMinutes: 12,
    featured: true,
    available: true,
  },
  {
    name: "Charcoal-Seared Wagyu Striploin",
    slug: "charcoal-seared-wagyu-striploin",
    category: "Chef's Signatures",
    description:
      "Binchotan-grilled Miyazaki A5 striploin finished with black truffle bordelaise, roasted bone marrow butter, and caramelized shallot.",
    tastingNotes:
      "Velvety melt-in-the-mouth marbling kissed with white oak smoke and deep cellar reduction.",
    pairingSuggestion: "2017 Château Pichon Baron, Pauillac",
    allergens: "Dairy",
    priceCents: 8800,
    imageUrl: "/images/dish-wagyu.jpg",
    dietaryLabels: ["Gluten-Free", "Signature"],
    prepTimeMinutes: 24,
    featured: true,
    available: true,
  },
  {
    name: "Dry-Aged Rohan Duck Breast",
    slug: "dry-aged-rohan-duck-breast",
    category: "Artisanal Mains",
    description:
      "14-day crown-aged duck glazed in spiced wild blackberry jus with silky parsnip mousseline and crispy garden sage.",
    tastingNotes:
      "Crisp lacquered skin and tender rose-pink breast lifted by tart forest berries and warm winter spice.",
    pairingSuggestion: "2019 Côte-Rôtie Domaine Jamet",
    allergens: "Dairy",
    priceCents: 5400,
    imageUrl: "/images/dish-duck.jpg",
    dietaryLabels: ["Gluten-Free"],
    prepTimeMinutes: 22,
    featured: true,
    available: true,
  },
  {
    name: "Patagonian Sea Bass",
    slug: "patagonian-sea-bass",
    category: "Artisanal Mains",
    description:
      "Line-caught Chilean sea bass roasted in brown butter with champagne beurre blanc, braised baby fennel, and trout roe.",
    tastingNotes:
      "Buttery flaky white fish paired with delicate anise notes and effervescent citrus cream.",
    pairingSuggestion: "2020 Puligny-Montrachet 1er Cru",
    allergens: "Fish, Dairy",
    priceCents: 5800,
    imageUrl: "/images/dish-seabass.jpg",
    dietaryLabels: ["Gluten-Free", "Signature"],
    prepTimeMinutes: 20,
    featured: false,
    available: true,
  },
  {
    name: "Black Truffle Acquerello Risotto",
    slug: "black-truffle-acquerello-risotto",
    category: "Artisanal Mains",
    description:
      "Aged Acquerello Carnaroli rice simmered in wild mushroom consommé with chanterelles, winter black truffle, and 36-month Parmigiano.",
    tastingNotes:
      "Al dente creaminess layered with earthy woodland aromatics and nutty aged cheese crisp.",
    pairingSuggestion: "2018 Barbaresco Asili, Bruno Giacosa",
    allergens: "Dairy",
    priceCents: 4600,
    imageUrl: "/images/dish-risotto.jpg",
    dietaryLabels: ["Vegetarian", "Gluten-Free"],
    prepTimeMinutes: 22,
    featured: true,
    available: true,
  },
  {
    name: "Wild Herb Roasted Pommes Fondantes",
    slug: "wild-herb-pommes-fondantes",
    category: "Accompaniments",
    description:
      "Yukon gold cylinders slow-braised in rosemary clarified butter, garlic confit, and flaky Maldon sea salt.",
    tastingNotes:
      "Golden crisp edges yielding to a rich, velvety potato center infused with thyme.",
    pairingSuggestion: "Pairs seamlessly with any Chef's Signature main",
    allergens: "Dairy",
    priceCents: 1800,
    imageUrl: "/images/dish-risotto.jpg",
    dietaryLabels: ["Vegetarian", "Gluten-Free"],
    prepTimeMinutes: 15,
    featured: false,
    available: true,
  },
  {
    name: "Charred Broccolini & Almond Gremolata",
    slug: "charred-broccolini-almond-gremolata",
    category: "Accompaniments",
    description:
      "Wood-fired heirloom broccolini tossed with preserved Meyer lemon, toasted Marcona almonds, and cold-pressed olive oil.",
    tastingNotes:
      "Crisp smoky brassicas brightened by vibrant citrus zest and toasted almond crunch.",
    pairingSuggestion: "Crisp Sancerre or Botanical Tonic",
    allergens: "Tree Nuts",
    priceCents: 1600,
    imageUrl: "/images/dish-burrata.jpg",
    dietaryLabels: ["Vegan", "Gluten-Free"],
    prepTimeMinutes: 12,
    featured: false,
    available: true,
  },
  {
    name: "Valrhona 70% Chocolate Soufflé",
    slug: "valrhona-chocolate-souffle",
    category: "Patisserie",
    description:
      "Warm Guanaja dark chocolate soufflé baked to order, finished with 24k gold flake and poured Tahitian vanilla bean crème anglaise.",
    tastingNotes:
      "Featherlight cocoa cloud with a molten heart balanced by cool aromatic vanilla cream.",
    pairingSuggestion: "20-Year Tawny Port or Espresso Martini",
    allergens: "Dairy, Egg, Gluten",
    priceCents: 2400,
    imageUrl: "/images/dish-souffle.jpg",
    dietaryLabels: ["Vegetarian", "Signature"],
    prepTimeMinutes: 20,
    featured: true,
    available: true,
  },
  {
    name: "Bronte Pistachio & Rose Mille-Feuille",
    slug: "pistachio-rose-mille-feuille",
    category: "Patisserie",
    description:
      "Caramelized inverted puff pastry layered with roasted Sicilian pistachio diplomat cream and Damask rose gelée.",
    tastingNotes:
      "Shatteringly crisp pastry ribbons meeting silky roasted nut cream and subtle floral lift.",
    pairingSuggestion: "Moscato d'Asti or Ceremonial Matcha",
    allergens: "Dairy, Egg, Gluten, Tree Nuts",
    priceCents: 2200,
    imageUrl: "/images/dish-millefeuille.jpg",
    dietaryLabels: ["Vegetarian"],
    prepTimeMinutes: 12,
    featured: false,
    available: true,
  },
  {
    name: "Emerald Forest Old-Fashioned",
    slug: "emerald-forest-old-fashioned",
    category: "Cellar & Botanicals",
    description:
      "Small-batch Japanese whisky infused with charred rosemary, Douglas fir bitters, raw wildflower honey, and expressed blood orange.",
    tastingNotes:
      "Silky oak warmth layered with alpine pine aromatics and a lingering smoky citrus finish.",
    pairingSuggestion: "Ideal aperitif or digestif alongside dark chocolate",
    allergens: "None",
    priceCents: 2400,
    imageUrl: "/images/dish-cocktail.jpg",
    dietaryLabels: ["Vegan", "Gluten-Free", "Signature"],
    prepTimeMinutes: 6,
    featured: true,
    available: true,
  },
];

export function shouldSeedDemoData(): boolean {
  if (process.env.SEED_DEMO_DATA === "true") return true;
  if (process.env.SEED_DEMO_DATA === "false") return false;
  return process.env.NODE_ENV !== "production";
}

export async function seedDatabase() {
  const db = await getDb();

  // Menu catalog seeds safely on any empty menu table (independent of users)
  const [{ value: menuCount }] = await db
    .select({ value: count() })
    .from(menuItems);

  let insertedMenu: (typeof menuItems.$inferSelect)[] = [];
  if (Number(menuCount) === 0) {
    insertedMenu = await db
      .insert(menuItems)
      .values(DEFAULT_MENU_CATALOG)
      .returning();
  }

  const [{ value: userCount }] = await db
    .select({ value: count() })
    .from(users);

  // Optional secure initial admin bootstrap via environment variables (no hardcoded credentials)
  const initialAdminEmail = process.env.ADMIN_INITIAL_EMAIL?.trim().toLowerCase();
  const initialAdminPassword = process.env.ADMIN_INITIAL_PASSWORD;
  if (Number(userCount) === 0 && initialAdminEmail && initialAdminPassword) {
    if (initialAdminPassword.length < 12) {
      throw new Error(
        "ADMIN_INITIAL_PASSWORD must be at least 12 characters when bootstrapping an admin account."
      );
    }
    await db.insert(users).values({
      name: process.env.ADMIN_INITIAL_NAME?.trim() || "Managing Director",
      email: initialAdminEmail,
      passwordHash: hashPassword(initialAdminPassword),
      role: "admin",
      phone: null,
      dietaryNotes: null,
    });
    return;
  }

  if (!shouldSeedDemoData()) {
    return;
  }

  if (Number(userCount) === 0) {
    const insertedUsers = await db
      .insert(users)
      .values([
        {
          name: "Eleanor Vance",
          email: "guest@dinedesk.com",
          passwordHash: hashPassword("DineDesk2026!"),
          role: "customer",
          phone: "+1 (212) 555-0148",
          dietaryNotes: "Pescatarian preference; enjoys champagne pairings.",
        },
        {
          name: "Chef Laurent Moreau",
          email: "chef@dinedesk.com",
          passwordHash: hashPassword("Kitchen2026!"),
          role: "kitchen",
          phone: "+1 (212) 555-0192",
          dietaryNotes: "Executive Kitchen Brigade Lead",
        },
        {
          name: "Julian Sterling",
          email: "admin@dinedesk.com",
          passwordHash: hashPassword("Admin2026!"),
          role: "admin",
          phone: "+1 (212) 555-0101",
          dietaryNotes: "Managing Director & Maître d'",
        },
        {
          name: "Camille Laurent",
          email: "camille@example.com",
          passwordHash: hashPassword("Guest2026!"),
          role: "customer",
          phone: "+1 (212) 555-0177",
          dietaryNotes: "Gluten-free preference",
        },
      ])
      .returning();

    const guestUser = insertedUsers[0];
    const camilleUser = insertedUsers[3];

    if (insertedMenu.length === 0) {
      insertedMenu = await db.select().from(menuItems);
    }

    const [{ value: orderCount }] = await db
      .select({ value: count() })
      .from(orders);

    if (Number(orderCount) === 0 && insertedMenu.length >= 12) {
      const now = Date.now();
      const sampleOrdersData = [
        {
          orderNumber: "DD-2601",
          userId: guestUser.id,
          customerName: guestUser.name,
          customerEmail: guestUser.email,
          customerPhone: guestUser.phone || "+1 (212) 555-0148",
          fulfillmentType: "dine_in",
          tableOrAddress: "Salon Table 04",
          paymentMethod: "card",
          paymentStatus: "paid",
          status: "preparing",
          notes: "Celebration dinner — please pace mains 15 minutes after starters.",
          createdAt: new Date(now - 1000 * 60 * 14),
          items: [
            { item: insertedMenu[0], qty: 2 },
            { item: insertedMenu[3], qty: 1 },
            { item: insertedMenu[11], qty: 2 },
          ],
        },
        {
          orderNumber: "DD-2602",
          userId: camilleUser.id,
          customerName: camilleUser.name,
          customerEmail: camilleUser.email,
          customerPhone: camilleUser.phone || "+1 (212) 555-0177",
          fulfillmentType: "pickup",
          tableOrAddress: "Concierge Desk Pickup",
          paymentMethod: "apple_pay",
          paymentStatus: "paid",
          status: "placed",
          notes: "Allergy note: Strictly gluten-free preparation.",
          createdAt: new Date(now - 1000 * 60 * 5),
          items: [
            { item: insertedMenu[1], qty: 1 },
            { item: insertedMenu[6], qty: 2 },
          ],
        },
        {
          orderNumber: "DD-2603",
          userId: guestUser.id,
          customerName: guestUser.name,
          customerEmail: guestUser.email,
          customerPhone: guestUser.phone || "+1 (212) 555-0148",
          fulfillmentType: "delivery",
          tableOrAddress: "742 Madison Avenue, Penthouse B",
          paymentMethod: "card",
          paymentStatus: "paid",
          status: "ready",
          notes: "Leave with building concierge.",
          createdAt: new Date(now - 1000 * 60 * 28),
          items: [
            { item: insertedMenu[4], qty: 2 },
            { item: insertedMenu[9], qty: 2 },
          ],
        },
        {
          orderNumber: "DD-2604",
          userId: guestUser.id,
          customerName: guestUser.name,
          customerEmail: guestUser.email,
          customerPhone: guestUser.phone || "+1 (212) 555-0148",
          fulfillmentType: "dine_in",
          tableOrAddress: "Chef's Counter 02",
          paymentMethod: "pay_at_table",
          paymentStatus: "paid",
          status: "completed",
          notes: "Evening tasting experience.",
          createdAt: new Date(now - 1000 * 60 * 60 * 26),
          items: [
            { item: insertedMenu[2], qty: 1 },
            { item: insertedMenu[5], qty: 1 },
            { item: insertedMenu[10], qty: 1 },
          ],
        },
        {
          orderNumber: "DD-2605",
          userId: camilleUser.id,
          customerName: camilleUser.name,
          customerEmail: camilleUser.email,
          customerPhone: camilleUser.phone || "+1 (212) 555-0177",
          fulfillmentType: "dine_in",
          tableOrAddress: "Garden Terrace 07",
          paymentMethod: "card",
          paymentStatus: "paid",
          status: "completed",
          notes: null,
          createdAt: new Date(now - 1000 * 60 * 60 * 50),
          items: [
            { item: insertedMenu[0], qty: 2 },
            { item: insertedMenu[3], qty: 2 },
          ],
        },
      ];

      for (const sample of sampleOrdersData) {
        const subtotalCents = sample.items.reduce(
          (sum, x) => sum + x.item.priceCents * x.qty,
          0
        );
        const taxCents = Math.round(subtotalCents * 0.085);
        const serviceFeeCents =
          sample.fulfillmentType === "delivery" ? 1200 : 0;
        const totalCents = subtotalCents + taxCents + serviceFeeCents;

        const [insertedOrder] = await db
          .insert(orders)
          .values({
            orderNumber: sample.orderNumber,
            userId: sample.userId,
            customerName: sample.customerName,
            customerEmail: sample.customerEmail,
            customerPhone: sample.customerPhone,
            fulfillmentType: sample.fulfillmentType,
            tableOrAddress: sample.tableOrAddress,
            paymentMethod: sample.paymentMethod,
            paymentStatus: sample.paymentStatus,
            status: sample.status,
            notes: sample.notes,
            subtotalCents,
            taxCents,
            serviceFeeCents,
            totalCents,
            createdAt: sample.createdAt,
            updatedAt: sample.createdAt,
          })
          .returning();

        await db.insert(orderItems).values(
          sample.items.map((x) => ({
            orderId: insertedOrder.id,
            menuItemId: x.item.id,
            itemName: x.item.name,
            itemImage: x.item.imageUrl,
            unitPriceCents: x.item.priceCents,
            quantity: x.qty,
          }))
        );
      }
    }

    const [{ value: resCount }] = await db
      .select({ value: count() })
      .from(reservations);

    if (Number(resCount) === 0) {
      const tomorrow = new Date(Date.now() + 86400000)
        .toISOString()
        .slice(0, 10);
      const nextWeek = new Date(Date.now() + 86400000 * 4)
        .toISOString()
        .slice(0, 10);

      await db.insert(reservations).values([
        {
          confirmationCode: "RES-4108",
          userId: guestUser.id,
          customerName: guestUser.name,
          customerEmail: guestUser.email,
          customerPhone: guestUser.phone || "+1 (212) 555-0148",
          reservationDate: tomorrow,
          timeSlot: "19:30",
          guestCount: 2,
          seatingArea: "Chef's Counter",
          occasion: "Anniversary",
          specialRequests: "Corner seats facing the pass if available.",
          status: "confirmed",
        },
        {
          confirmationCode: "RES-4109",
          userId: camilleUser.id,
          customerName: camilleUser.name,
          customerEmail: camilleUser.email,
          customerPhone: camilleUser.phone || "+1 (212) 555-0177",
          reservationDate: tomorrow,
          timeSlot: "20:00",
          guestCount: 4,
          seatingArea: "Main Dining Room",
          occasion: "Business Dinner",
          specialRequests: "One guest is strictly gluten-free.",
          status: "confirmed",
        },
        {
          confirmationCode: "RES-4110",
          userId: guestUser.id,
          customerName: guestUser.name,
          customerEmail: guestUser.email,
          customerPhone: guestUser.phone || "+1 (212) 555-0148",
          reservationDate: nextWeek,
          timeSlot: "18:30",
          guestCount: 6,
          seatingArea: "Private Salon",
          occasion: "Milestone Celebration",
          specialRequests: "Sommelier tasting flight requested.",
          status: "confirmed",
        },
      ]);
    }
  }
}
