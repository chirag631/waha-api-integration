// generated-with-ai
import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { Tenant, User, UserRole } from '../entities';

export async function seedInitialData(dataSource: DataSource): Promise<void> {
  const tenantRepository = dataSource.getRepository(Tenant);
  const userRepository = dataSource.getRepository(User);

  // Create multiple tenants to demonstrate multi-tenancy

  // Tenant 1: Acme Corporation
  const acmeTenant = tenantRepository.create({
    name: 'Acme Corporation',
    status: 'active',
    config: {
      maxSessions: 10,
      maxUsers: 50,
      features: ['whatsapp', 'analytics', 'bulk_messaging'],
    },
  });

  const savedAcmeTenant = await tenantRepository.save(acmeTenant);
  console.log('✅ Created tenant:', savedAcmeTenant.name);

  // Tenant 2: TechStart Inc
  const techStartTenant = tenantRepository.create({
    name: 'TechStart Inc',
    status: 'active',
    config: {
      maxSessions: 5,
      maxUsers: 20,
      features: ['whatsapp', 'basic_analytics'],
    },
  });

  const savedTechStartTenant = await tenantRepository.save(techStartTenant);
  console.log('✅ Created tenant:', savedTechStartTenant.name);

  // Tenant 3: Global Retail Ltd
  const retailTenant = tenantRepository.create({
    name: 'Global Retail Ltd',
    status: 'active',
    config: {
      maxSessions: 15,
      maxUsers: 100,
      features: ['whatsapp', 'analytics', 'bulk_messaging', 'crm_integration'],
    },
  });

  const savedRetailTenant = await tenantRepository.save(retailTenant);
  console.log('✅ Created tenant:', savedRetailTenant.name);

  // Create users for each tenant to demonstrate multi-tenancy

  // ACME CORPORATION USERS
  console.log('\n👥 Creating users for Acme Corporation...');

  const acmeAdmin = userRepository.create({
    tenantId: savedAcmeTenant.id,
    email: 'admin@acme.com',
    firstName: 'John',
    lastName: 'Smith',
    passwordHash: await bcrypt.hash('admin123', 10),
    role: UserRole.TENANT_ADMIN,
    isActive: true,
  });
  await userRepository.save(acmeAdmin);
  console.log('✅ Created Acme admin:', acmeAdmin.email);

  const acmeManager = userRepository.create({
    tenantId: savedAcmeTenant.id,
    email: 'manager@acme.com',
    firstName: 'Sarah',
    lastName: 'Johnson',
    passwordHash: await bcrypt.hash('manager123', 10),
    role: UserRole.MANAGER,
    isActive: true,
  });
  await userRepository.save(acmeManager);
  console.log('✅ Created Acme manager:', acmeManager.email);

  const acmeAgent = userRepository.create({
    tenantId: savedAcmeTenant.id,
    email: 'agent@acme.com',
    firstName: 'Mike',
    lastName: 'Davis',
    passwordHash: await bcrypt.hash('agent123', 10),
    role: UserRole.AGENT,
    isActive: true,
  });
  await userRepository.save(acmeAgent);
  console.log('✅ Created Acme agent:', acmeAgent.email);

  // TECHSTART INC USERS
  console.log('\n👥 Creating users for TechStart Inc...');

  const techAdmin = userRepository.create({
    tenantId: savedTechStartTenant.id,
    email: 'admin@techstart.com',
    firstName: 'Emily',
    lastName: 'Chen',
    passwordHash: await bcrypt.hash('admin123', 10),
    role: UserRole.TENANT_ADMIN,
    isActive: true,
  });
  await userRepository.save(techAdmin);
  console.log('✅ Created TechStart admin:', techAdmin.email);

  const techAgent = userRepository.create({
    tenantId: savedTechStartTenant.id,
    email: 'agent@techstart.com',
    firstName: 'David',
    lastName: 'Wilson',
    passwordHash: await bcrypt.hash('agent123', 10),
    role: UserRole.AGENT,
    isActive: true,
  });
  await userRepository.save(techAgent);
  console.log('✅ Created TechStart agent:', techAgent.email);

  // GLOBAL RETAIL LTD USERS
  console.log('\n👥 Creating users for Global Retail Ltd...');

  const retailAdmin = userRepository.create({
    tenantId: savedRetailTenant.id,
    email: 'admin@globalretail.com',
    firstName: 'Lisa',
    lastName: 'Anderson',
    passwordHash: await bcrypt.hash('admin123', 10),
    role: UserRole.TENANT_ADMIN,
    isActive: true,
  });
  await userRepository.save(retailAdmin);
  console.log('✅ Created Retail admin:', retailAdmin.email);

  const retailManager = userRepository.create({
    tenantId: savedRetailTenant.id,
    email: 'manager@globalretail.com',
    firstName: 'Robert',
    lastName: 'Brown',
    passwordHash: await bcrypt.hash('manager123', 10),
    role: UserRole.MANAGER,
    isActive: true,
  });
  await userRepository.save(retailManager);
  console.log('✅ Created Retail manager:', retailManager.email);

  const retailAgent1 = userRepository.create({
    tenantId: savedRetailTenant.id,
    email: 'agent1@globalretail.com',
    firstName: 'Jessica',
    lastName: 'Taylor',
    passwordHash: await bcrypt.hash('agent123', 10),
    role: UserRole.AGENT,
    isActive: true,
  });
  await userRepository.save(retailAgent1);
  console.log('✅ Created Retail agent 1:', retailAgent1.email);

  const retailAgent2 = userRepository.create({
    tenantId: savedRetailTenant.id,
    email: 'agent2@globalretail.com',
    firstName: 'Kevin',
    lastName: 'Martinez',
    passwordHash: await bcrypt.hash('agent123', 10),
    role: UserRole.AGENT,
    isActive: true,
  });
  await userRepository.save(retailAgent2);
  console.log('✅ Created Retail agent 2:', retailAgent2.email);

  const retailAuditor = userRepository.create({
    tenantId: savedRetailTenant.id,
    email: 'auditor@globalretail.com',
    firstName: 'Amanda',
    lastName: 'White',
    passwordHash: await bcrypt.hash('auditor123', 10),
    role: UserRole.AUDITOR,
    isActive: true,
  });
  await userRepository.save(retailAuditor);
  console.log('✅ Created Retail auditor:', retailAuditor.email);

  console.log('\n🎉 Multi-tenant seed data created successfully!');
  console.log('\n🏢 TENANT 1: Acme Corporation');
  console.log('- Admin: admin@acme.com / admin123');
  console.log('- Manager: manager@acme.com / manager123');
  console.log('- Agent: agent@acme.com / agent123');

  console.log('\n🏢 TENANT 2: TechStart Inc');
  console.log('- Admin: admin@techstart.com / admin123');
  console.log('- Agent: agent@techstart.com / agent123');

  console.log('\n🏢 TENANT 3: Global Retail Ltd');
  console.log('- Admin: admin@globalretail.com / admin123');
  console.log('- Manager: manager@globalretail.com / manager123');
  console.log('- Agent 1: agent1@globalretail.com / agent123');
  console.log('- Agent 2: agent2@globalretail.com / agent123');
  console.log('- Auditor: auditor@globalretail.com / auditor123');

  console.log('\n🔐 All passwords: admin123, manager123, agent123, auditor123');
  console.log('\n✨ Each tenant has completely isolated data!');
  console.log('   - Users can only see their own tenant\'s data');
  console.log('   - Sessions and messages are tenant-specific');
  console.log('   - Perfect multi-tenancy demonstration!');
}
