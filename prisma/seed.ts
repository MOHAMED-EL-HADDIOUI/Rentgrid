import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "owner@example.com";
  const password = await bcrypt.hash("password123", 10);
  const owner = await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, name: "Demo Owner", password, role: "landlord" },
  });
  const property = await prisma.property.upsert({
    where: { id: "seed-property-1" },
    update: {},
    create: { id: "seed-property-1", name: "Demo Property", address: "123 Main St", ownerId: owner.id },
  });
  await prisma.unit.upsert({
    where: { id: "seed-unit-1" },
    update: {},
    create: { id: "seed-unit-1", propertyId: property.id, label: "Unit A", rent: 120000 },
  });
  console.log({ owner: owner.email, property: property.name });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
