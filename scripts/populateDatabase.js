import { prisma } from "../lib/prisma.js";
import bcrypt from "bcryptjs";

async function main() {
  const password = await bcrypt.hash(process.env.USER_PW, 10);

  const user = await prisma.user.create({
    data: {
      username: "jack",
      firstname: "Jack",
      lastname: "Smith",
      password: password,
      folders: {
        create: [
          {
            name: "My Documents",
          },
          {
            name: "Other stuff",
          },
        ],
      },
    },
    include: {
      folders: true,
    },
  });

  console.log("Created user:", user);

  const allUsers = await prisma.user.findMany();
  console.log("All users:", JSON.stringify(allUsers, null, 2));
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
