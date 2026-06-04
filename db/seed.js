require('dotenv').config();
const sequelize = require('../src/config/database');
const { User, Deal, Investment, Interest, InvestorPreference } = require('../src/models');
const bcrypt = require('bcryptjs');

const seed = async () => {
  try {
    console.log('🌱 Seeding database...');

    // Sync database
    await sequelize.sync({ force: true });
    console.log('✓ Database synced');

    // Create users
    const investor1 = await User.create({
      email: 'investor1@example.com',
      password: 'password123',
      role: 'investor',
      firstName: 'John',
      lastName: 'Investor'
    });

    const investor2 = await User.create({
      email: 'investor2@example.com',
      password: 'password123',
      role: 'investor',
      firstName: 'Jane',
      lastName: 'Capital'
    });

    const investor3 = await User.create({
      email: 'investor3@example.com',
      password: 'password123',
      role: 'investor',
      firstName: 'Mike',
      lastName: 'Venture'
    });

    const corporate1 = await User.create({
      email: 'corporate1@example.com',
      password: 'password123',
      role: 'corporate',
      firstName: 'Alice',
      lastName: 'CEO',
      companyName: 'TechStartup Inc'
    });

    const corporate2 = await User.create({
      email: 'corporate2@example.com',
      password: 'password123',
      role: 'corporate',
      firstName: 'Bob',
      lastName: 'Founder',
      companyName: 'FinTech Solutions'
    });

    const admin = await User.create({
      email: 'admin@example.com',
      password: 'password123',
      role: 'admin',
      firstName: 'Admin',
      lastName: 'User'
    });

    console.log('✓ Users created');

    // Create investor preferences
    await InvestorPreference.create({
      userId: investor1.id,
      riskAppetite: 'medium',
      preferredIndustries: ['FinTech', 'Tech'],
      minBudget: 10000,
      maxBudget: 100000
    });

    await InvestorPreference.create({
      userId: investor2.id,
      riskAppetite: 'high',
      preferredIndustries: ['Tech', 'Biotech'],
      minBudget: 50000,
      maxBudget: 500000
    });

    await InvestorPreference.create({
      userId: investor3.id,
      riskAppetite: 'low',
      preferredIndustries: ['FinTech', 'Healthcare'],
      minBudget: 5000,
      maxBudget: 50000
    });

    console.log('✓ Investor preferences created');

    // Create deals
    const closingDate = new Date();
    closingDate.setDate(closingDate.getDate() + 90);

    const deal1 = await Deal.create({
      corporateId: corporate1.id,
      companyName: 'TechStartup Inc',
      industry: 'Tech',
      investmentRequired: 500000,
      expectedROI: 25,
      riskLevel: 'medium',
      description: 'Building an AI-powered SaaS platform',
      minInvestment: 10000,
      maxInvestment: 100000,
      targetAmount: 500000,
      closingDate: closingDate,
      tags: ['AI', 'SaaS', 'B2B']
    });

    const deal2 = await Deal.create({
      corporateId: corporate1.id,
      companyName: 'TechStartup Inc - Series B',
      industry: 'Tech',
      investmentRequired: 1000000,
      expectedROI: 35,
      riskLevel: 'high',
      description: 'Expansion and product development',
      minInvestment: 50000,
      maxInvestment: 200000,
      targetAmount: 1000000,
      closingDate: closingDate,
      tags: ['Growth', 'B2B', 'AI']
    });

    const deal3 = await Deal.create({
      corporateId: corporate2.id,
      companyName: 'FinTech Solutions',
      industry: 'FinTech',
      investmentRequired: 750000,
      expectedROI: 30,
      riskLevel: 'medium',
      description: 'Digital payment platform for SMEs',
      minInvestment: 25000,
      maxInvestment: 150000,
      targetAmount: 750000,
      closingDate: closingDate,
      tags: ['Payments', 'SME', 'Digital']
    });

    const deal4 = await Deal.create({
      corporateId: corporate2.id,
      companyName: 'FinTech Solutions - Mobile App',
      industry: 'FinTech',
      investmentRequired: 300000,
      expectedROI: 20,
      riskLevel: 'low',
      description: 'Mobile banking application',
      minInvestment: 5000,
      maxInvestment: 50000,
      targetAmount: 300000,
      closingDate: closingDate,
      tags: ['Mobile', 'Banking', 'App']
    });

    const deal5 = await Deal.create({
      corporateId: corporate1.id,
      companyName: 'HealthTech Innovations',
      industry: 'Healthcare',
      investmentRequired: 600000,
      expectedROI: 28,
      riskLevel: 'medium',
      description: 'Telehealth platform with AI diagnostics',
      minInvestment: 20000,
      maxInvestment: 120000,
      targetAmount: 600000,
      closingDate: closingDate,
      tags: ['Healthcare', 'AI', 'Telehealth']
    });

    const deal6 = await Deal.create({
      corporateId: corporate2.id,
      companyName: 'EdTech Platform',
      industry: 'Education',
      investmentRequired: 400000,
      expectedROI: 22,
      riskLevel: 'low',
      description: 'Online education marketplace',
      minInvestment: 8000,
      maxInvestment: 80000,
      targetAmount: 400000,
      closingDate: closingDate,
      tags: ['Education', 'Online', 'B2B2C']
    });

    const deal7 = await Deal.create({
      corporateId: corporate1.id,
      companyName: 'Biotech Research',
      industry: 'Biotech',
      investmentRequired: 2000000,
      expectedROI: 45,
      riskLevel: 'high',
      description: 'Drug discovery and development',
      minInvestment: 100000,
      maxInvestment: 500000,
      targetAmount: 2000000,
      closingDate: closingDate,
      tags: ['Biotech', 'Research', 'Pharma']
    });

    const deal8 = await Deal.create({
      corporateId: corporate2.id,
      companyName: 'Green Energy Solutions',
      industry: 'Energy',
      investmentRequired: 1500000,
      expectedROI: 18,
      riskLevel: 'low',
      description: 'Solar panel manufacturing',
      minInvestment: 25000,
      maxInvestment: 200000,
      targetAmount: 1500000,
      closingDate: closingDate,
      tags: ['Solar', 'Green', 'Manufacturing']
    });

    const deal9 = await Deal.create({
      corporateId: corporate1.id,
      companyName: 'E-Commerce Platform',
      industry: 'Commerce',
      investmentRequired: 800000,
      expectedROI: 32,
      riskLevel: 'medium',
      description: 'Multi-vendor marketplace for Asia',
      minInvestment: 30000,
      maxInvestment: 150000,
      targetAmount: 800000,
      closingDate: closingDate,
      tags: ['E-Commerce', 'Marketplace', 'Asia']
    });

    const deal10 = await Deal.create({
      corporateId: corporate2.id,
      companyName: 'Logistics AI',
      industry: 'Logistics',
      investmentRequired: 500000,
      expectedROI: 26,
      riskLevel: 'medium',
      description: 'AI-powered supply chain optimization',
      minInvestment: 15000,
      maxInvestment: 100000,
      targetAmount: 500000,
      closingDate: closingDate,
      tags: ['Logistics', 'AI', 'Supply Chain']
    });

    console.log('✓ Deals created');

    // Calculate risk scores
    const deals = [deal1, deal2, deal3, deal4, deal5, deal6, deal7, deal8, deal9, deal10];
    for (const deal of deals) {
      deal.riskScore = Deal.calculateRiskScore(deal.riskLevel, deal.expectedROI);
      await deal.save();
    }

    console.log('✓ Risk scores calculated');

    // Create investments
    const inv1 = await Investment.create({
      dealId: deal1.id,
      investorId: investor1.id,
      amount: 50000,
      status: 'confirmed'
    });

    const inv2 = await Investment.create({
      dealId: deal1.id,
      investorId: investor2.id,
      amount: 75000,
      status: 'confirmed'
    });

    const inv3 = await Investment.create({
      dealId: deal3.id,
      investorId: investor1.id,
      amount: 40000,
      status: 'confirmed'
    });

    const inv4 = await Investment.create({
      dealId: deal4.id,
      investorId: investor3.id,
      amount: 25000,
      status: 'confirmed'
    });

    const inv5 = await Investment.create({
      dealId: deal2.id,
      investorId: investor2.id,
      amount: 150000,
      status: 'confirmed'
    });

    console.log('✓ Investments created');

    // Update deal raised amounts
    deal1.currentRaisedAmount = 125000;
    deal1.status = 'partially_filled';
    await deal1.save();

    deal3.currentRaisedAmount = 40000;
    deal3.status = 'partially_filled';
    await deal3.save();

    deal4.currentRaisedAmount = 25000;
    deal4.status = 'partially_filled';
    await deal4.save();

    deal2.currentRaisedAmount = 150000;
    deal2.status = 'partially_filled';
    await deal2.save();

    console.log('✓ Deal amounts updated');

    // Create interests
    await Interest.create({
      dealId: deal1.id,
      investorId: investor3.id,
      amount: null
    });

    await Interest.create({
      dealId: deal2.id,
      investorId: investor1.id,
      amount: null
    });

    await Interest.create({
      dealId: deal5.id,
      investorId: investor1.id,
      amount: null
    });

    await Interest.create({
      dealId: deal6.id,
      investorId: investor3.id,
      amount: null
    });

    await Interest.create({
      dealId: deal3.id,
      investorId: investor2.id,
      amount: null
    });

    console.log('✓ Interests created');

    console.log(`
╔════════════════════════════════════════╗
║        Seed Complete! 🎉               ║
╠════════════════════════════════════════╣
║ Users:       6 (3 investors, 2 corps,   ║
║              1 admin)                   ║
║ Deals:      10                          ║
║ Investments: 5                          ║
║ Interests:   5                          ║
╚════════════════════════════════════════╝

Test Credentials:
─────────────────
Investor:  investor1@example.com / password123
Corporate: corporate1@example.com / password123
Admin:     admin@example.com / password123
    `);

    process.exit(0);
  } catch (error) {
    console.error('✗ Seeding failed:', error);
    process.exit(1);
  }
};

seed();
