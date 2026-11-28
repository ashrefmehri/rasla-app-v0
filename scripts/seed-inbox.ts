/**
 * Dev only: seeds ~8 realistic conversations into a shop's inbox.
 *
 *   npm run db:seed:inbox                       (uses the only shop, or lists them)
 *   npm run db:seed:inbox -- --email you@x.tn   (the first shop of that user)
 *   npm run db:seed:inbox -- --shop <organizationId>
 *
 * Idempotent: removes this script's previous customers (psid "seed-…") for that shop first.
 */
import { and, eq, like } from "drizzle-orm";
import { db } from "@/db";
import { conversation, customer, member, message, organization, user, type MessageAttachment } from "@/db/schema";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to seed in production.");
  process.exit(1);
}

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000);
const daysAgo = (d: number, m = 0) => new Date(Date.now() - d * 86_400_000 - m * 60_000);

type SeedMessage = { sender: "customer" | "assistant" | "seller"; text: string; at: Date; attachments?: MessageAttachment[] };
type SeedConversation = {
  key: string;
  name: string;
  phone?: string;
  city?: string;
  language?: "derja" | "arabizi" | "fr" | "ar";
  sourceLabel?: string;
  channel: "messenger" | "comment";
  status: "ai" | "needs_you" | "you" | "closed";
  assistantActive?: boolean;
  pinned?: boolean;
  unread?: number;
  messages: SeedMessage[];
};

const robe: MessageAttachment = { type: "product", name: "Robe bleu marine", details: "S · M · L — en stock", price: 45 };
const orderSami: MessageAttachment = {
  type: "order_summary",
  lines: [{ label: "Robe bleu marine · M", amount: 45 }],
  delivery: { label: "Livraison · Sousse", amount: 7 },
  total: 52,
  prompt: "Nconfirmi ? (wa7ed / oui)",
};

const data: SeedConversation[] = [
  {
    key: "sami",
    name: "Sami B.",
    phone: "+21620123456",
    city: "Sousse",
    language: "arabizi",
    sourceLabel: "Commentaire sur « Robe bleu marine »",
    channel: "messenger",
    status: "ai",
    pinned: true,
    unread: 2,
    messages: [
      { sender: "customer", text: "3aslema, b9adech el robe hethi?", at: minutesAgo(23) },
      {
        sender: "assistant",
        text: "عسلامة! الروبة الكحلة بـ 45 د.ت، والتوصيل 7 د.ت. فمّا S، M و L. شنوة المقاس متاعك؟",
        at: minutesAgo(23),
        attachments: [robe],
      },
      { sender: "customer", text: "Taille M, livraison l Sousse. Esmi Sami, 20 123 456", at: minutesAgo(21) },
      { sender: "assistant", text: "", at: minutesAgo(20), attachments: [orderSami] },
    ],
  },
  {
    key: "amira",
    name: "Amira H.",
    phone: "+21698765432",
    city: "Tunis",
    language: "arabizi",
    channel: "messenger",
    status: "needs_you",
    assistantActive: false,
    pinned: true,
    unread: 1,
    messages: [
      { sender: "customer", text: "Salem, 3malt commande nhar el sebt", at: minutesAgo(45) },
      { sender: "assistant", text: "Bonjour Amira, je vérifie votre commande.", at: minutesAgo(44) },
      { sender: "customer", text: "El colis ma wsolch lyouma, chnowa sar ?", at: minutesAgo(42) },
    ],
  },
  {
    key: "ines",
    name: "Ines K.",
    city: "Sfax",
    language: "arabizi",
    channel: "messenger",
    status: "needs_you",
    unread: 1,
    messages: [
      { sender: "customer", text: "Ya3tik essa7a, el sac el noir mawjoud ?", at: minutesAgo(70) },
      { sender: "assistant", text: "Oui, le sac noir est disponible à 39 DT.", at: minutesAgo(69) },
      { sender: "customer", text: "Fama remise ken nechri 2 ?", at: minutesAgo(65) },
    ],
  },
  {
    key: "youssef",
    name: "Youssef T.",
    phone: "+21655111222",
    city: "Monastir",
    language: "fr",
    channel: "messenger",
    status: "ai",
    messages: [
      { sender: "customer", text: "Bonjour, je veux la chemise blanche en L, livraison à Monastir.", at: minutesAgo(95) },
      {
        sender: "assistant",
        text: "",
        at: minutesAgo(94),
        attachments: [
          {
            type: "order_summary",
            lines: [{ label: "Chemise blanche · L", amount: 38 }],
            delivery: { label: "Livraison · Monastir", amount: 7 },
            total: 45,
            prompt: "Vous confirmez la commande ?",
          },
        ],
      },
      { sender: "customer", text: "Oui je confirme", at: minutesAgo(92) },
      { sender: "assistant", text: "Commande confirmée, merci", at: minutesAgo(91) },
    ],
  },
  {
    key: "leila",
    name: "Leila M.",
    city: "Nabeul",
    language: "fr",
    channel: "messenger",
    status: "you",
    assistantActive: false,
    messages: [
      { sender: "customer", text: "Bonjour, la jupe plissée existe en beige ?", at: daysAgo(1, 120) },
      { sender: "seller", text: "Bonjour Leila, oui en beige et en noir, 42 DT.", at: daysAgo(1, 110) },
      { sender: "customer", text: "Merci, je réfléchis", at: daysAgo(1, 100) },
    ],
  },
  {
    key: "nour",
    name: "Nour R.",
    city: "Bizerte",
    language: "arabizi",
    sourceLabel: "Commentaire sur « Sac cabas »",
    channel: "comment",
    status: "ai",
    messages: [
      { sender: "customer", text: "Prix ?", at: daysAgo(1, 300) },
      { sender: "assistant", text: "El sac mawjoud fi 2 couleurs, b 35 DT. Nab3athlek el tsawer fel privé ?", at: daysAgo(1, 299) },
    ],
  },
  {
    key: "mariem",
    name: "Mariem B.",
    city: "Kairouan",
    language: "derja",
    sourceLabel: "Commentaire sur « Ensemble été »",
    channel: "comment",
    status: "ai",
    unread: 1,
    messages: [
      { sender: "customer", text: "قداش الطقم؟ و فما مقاس XL؟", at: minutesAgo(130) },
      { sender: "assistant", text: "الطقم بـ 59 د.ت، والـ XL موجود. نبعثلك التفاصيل في المسنجر؟", at: minutesAgo(129) },
    ],
  },
  {
    key: "karim",
    name: "Karim S.",
    phone: "+21622333444",
    city: "Sousse",
    language: "fr",
    channel: "messenger",
    status: "closed",
    assistantActive: true,
    messages: [
      { sender: "customer", text: "Bonjour, vous livrez à Sousse ?", at: daysAgo(4, 60) },
      { sender: "assistant", text: "Oui, la livraison à Sousse coûte 7 DT, sous 48 h.", at: daysAgo(4, 59) },
      { sender: "customer", text: "Parfait, merci.", at: daysAgo(4, 55) },
    ],
  },
];

function preview(m: SeedMessage) {
  const body = m.text || (m.attachments?.[0]?.type === "order_summary" ? "Récapitulatif de commande" : "Produit");
  const prefix = m.sender === "assistant" ? "Assistant : " : m.sender === "seller" ? "Vous : " : "";
  return (prefix + body).slice(0, 140);
}

async function pickShop(): Promise<{ id: string; name: string }> {
  const shopArg = process.argv.indexOf("--shop");
  if (shopArg !== -1) {
    const [row] = await db
      .select({ id: organization.id, name: organization.name })
      .from(organization)
      .where(eq(organization.id, process.argv[shopArg + 1] ?? ""))
      .limit(1);
    if (!row) throw new Error("No shop with that id.");
    return row;
  }
  const emailArg = process.argv.indexOf("--email");
  if (emailArg !== -1) {
    const email = process.argv[emailArg + 1]?.toLowerCase();
    const [row] = await db
      .select({ id: organization.id, name: organization.name })
      .from(user)
      .innerJoin(member, eq(member.userId, user.id))
      .innerJoin(organization, eq(organization.id, member.organizationId))
      .where(eq(user.email, email ?? ""))
      .limit(1);
    if (!row) throw new Error(`No shop found for ${email}.`);
    return row;
  }
  const shops = await db.select({ id: organization.id, name: organization.name }).from(organization).limit(20);
  if (shops.length === 1) return shops[0];
  if (shops.length === 0) throw new Error("No shop yet: sign up and finish step 2 first.");
  console.error("Several shops found. Re-run with --email <your account e-mail>:");
  for (const s of shops) console.error(`  - ${s.name} (${s.id})`);
  process.exit(1);
}

async function main() {
  const shop = await pickShop();
  console.log(`Seeding inbox for "${shop.name}"…`);

  // Cascades to conversations and messages.
  await db.delete(customer).where(and(eq(customer.organizationId, shop.id), like(customer.facebookPsid, "seed-%")));

  for (const c of data) {
    const customerId = crypto.randomUUID();
    const conversationId = crypto.randomUUID();
    const last = c.messages[c.messages.length - 1];
    await db.insert(customer).values({
      id: customerId,
      organizationId: shop.id,
      facebookPsid: `seed-${c.key}`,
      name: c.name,
      phone: c.phone,
      city: c.city,
      language: c.language,
      sourceLabel: c.sourceLabel,
      firstMessageAt: c.messages[0].at,
    });
    await db.insert(conversation).values({
      id: conversationId,
      organizationId: shop.id,
      customerId,
      channel: c.channel,
      status: c.status,
      assistantActive: c.assistantActive ?? c.status === "ai",
      pinned: c.pinned ?? false,
      lastMessageAt: last.at,
      lastMessagePreview: preview(last),
      unreadCount: c.unread ?? 0,
    });
    await db.insert(message).values(
      c.messages.map((m, i) => ({
        id: crypto.randomUUID(),
        conversationId,
        sender: m.sender,
        text: m.text,
        attachments: m.attachments ?? null,
        // Keep order stable when two messages share a minute.
        createdAt: new Date(m.at.getTime() + i * 1000),
      })),
    );
  }
  console.log(`Done: ${data.length} conversations.`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
