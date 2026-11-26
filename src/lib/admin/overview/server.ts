import { prisma } from "@/lib/prisma";

export async function getAdminOverviewStats() {
  const [
    projects,
    skills,
    categories,
    hiddenProjects,
    hiddenSkills,
    hiddenCategories,
    messages,
    unreadMessages,
    aboutBlocks,
    contacts,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.techStack.count(),
    prisma.skillCategory.count(),
    prisma.project.count({ where: { isVisible: false } }),
    prisma.techStack.count({ where: { isVisible: false } }),
    prisma.skillCategory.count({ where: { isVisible: false } }),
    prisma.contactMessage.count(),
    prisma.contactMessage.count({ where: { isRead: false } }),
    prisma.aboutBlock.count(),
    prisma.contact.count(),
  ]);

  const recentMessages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 8,
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      isRead: true,
    },
  });

  const recentProjects = await prisma.project.findMany({
    orderBy: { updatedAt: "desc" },
    take: 5,
    select: { id: true, title: true, updatedAt: true, isVisible: true },
  });

  return {
    totals: {
      projects,
      skills,
      categories,
      aboutBlocks,
      contacts,
      messages,
    },
    hidden: {
      projects: hiddenProjects,
      skills: hiddenSkills,
      categories: hiddenCategories,
    },
    unreadMessages,
    recentMessages,
    recentProjects,
  };
}