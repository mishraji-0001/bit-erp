import { Controller, Get, Query } from "@nestjs/common";
import { AuthUser, CurrentUser, Roles } from "../common/decorators";
import { ROLES, STAFF_ROLES } from "../common/roles";
import { PrismaService } from "../prisma/prisma.service";

@Controller("finance")
export class FinanceController {
  constructor(private readonly prisma: PrismaService) {}

  @Roles(ROLES.ACCOUNTS, ROLES.SUPERADMIN, ROLES.REGISTRAR)
  @Get("invoices")
  invoices(@Query("status") status?: string) {
    return this.prisma.feeInvoice.findMany({
      where: status ? { status: status.toUpperCase() } : undefined,
      include: { student: { include: { user: { select: { name: true } } } }, payments: true },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }

  @Roles(ROLES.ACCOUNTS, ROLES.SUPERADMIN, ROLES.REGISTRAR)
  @Get("summary")
  async summary() {
    const invoices = await this.prisma.feeInvoice.findMany();
    const collected = invoices.reduce((a, i) => a + i.paidAmount, 0);
    const billed = invoices.reduce((a, i) => a + i.amount, 0);
    const pending = billed - collected;
    const payments = await this.prisma.payment.findMany();
    const byMethod = payments.reduce<Record<string, number>>((acc, p) => {
      acc[p.method] = (acc[p.method] ?? 0) + p.amount;
      return acc;
    }, {});
    return { billed, collected, pending, count: invoices.length, byMethod };
  }

  @Roles(...STAFF_ROLES)
  @Get("payments")
  payments() {
    return this.prisma.payment.findMany({
      include: { student: { include: { user: { select: { name: true } } } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    });
  }
}
