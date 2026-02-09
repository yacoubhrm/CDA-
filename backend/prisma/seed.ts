import { PrismaClient, Role, GradeType } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clean existing data
  await prisma.grade.deleteMany();
  await prisma.scheduleSession.deleteMany();
  await prisma.teachingAssignment.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.classGroup.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing data');

  // Create Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.create({
    data: {
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@school.local',
      passwordHash: adminPassword,
      role: Role.ADMIN,
    },
  });
  console.log('👤 Created admin user:', adminUser.email);

  // Create Teacher
  const teacherPassword = await bcrypt.hash('teacher123', 10);
  const teacherUser = await prisma.user.create({
    data: {
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'teacher@school.local',
      passwordHash: teacherPassword,
      role: Role.TEACHER,
    },
  });

  const teacher = await prisma.teacher.create({
    data: {
      userId: teacherUser.id,
    },
  });
  console.log('👨‍🏫 Created teacher:', teacherUser.email);

  // Create Class Group
  const classGroup = await prisma.classGroup.create({
    data: {
      name: 'Terminale S1',
      level: 'Terminale',
    },
  });
  console.log('🏫 Created class group:', classGroup.name);

  // Create Subjects with different coefficients
  const mathSubject = await prisma.subject.create({
    data: {
      name: 'Mathématiques',
      coefficient: 4,
    },
  });

  const physicsSubject = await prisma.subject.create({
    data: {
      name: 'Physique',
      coefficient: 3,
    },
  });

  const frenchSubject = await prisma.subject.create({
    data: {
      name: 'Français',
      coefficient: 2,
    },
  });
  console.log('📚 Created subjects: Mathématiques (coef 4), Physique (coef 3), Français (coef 2)');

  // Create Teaching Assignments
  await prisma.teachingAssignment.create({
    data: {
      teacherId: teacher.id,
      classGroupId: classGroup.id,
      subjectId: mathSubject.id,
    },
  });

  await prisma.teachingAssignment.create({
    data: {
      teacherId: teacher.id,
      classGroupId: classGroup.id,
      subjectId: physicsSubject.id,
    },
  });
  console.log('📝 Created teaching assignments for teacher');

  // Create Student
  const studentPassword = await bcrypt.hash('student123', 10);
  const studentUser = await prisma.user.create({
    data: {
      firstName: 'Marie',
      lastName: 'Martin',
      email: 'student@school.local',
      passwordHash: studentPassword,
      role: Role.STUDENT,
    },
  });

  const student = await prisma.student.create({
    data: {
      userId: studentUser.id,
      classGroupId: classGroup.id,
      studentNumber: 'S-2026-001',
    },
  });
  console.log('🎓 Created student:', studentUser.email);

  // Create a second student
  const student2Password = await bcrypt.hash('student123', 10);
  const student2User = await prisma.user.create({
    data: {
      firstName: 'Pierre',
      lastName: 'Bernard',
      email: 'student2@school.local',
      passwordHash: student2Password,
      role: Role.STUDENT,
    },
  });

  const student2 = await prisma.student.create({
    data: {
      userId: student2User.id,
      classGroupId: classGroup.id,
      studentNumber: 'S-2026-002',
    },
  });
  console.log('🎓 Created second student:', student2User.email);

  // Create Schedule Sessions
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);

  await prisma.scheduleSession.create({
    data: {
      classGroupId: classGroup.id,
      subjectId: mathSubject.id,
      teacherId: teacher.id,
      startAt: tomorrow,
      endAt: new Date(tomorrow.getTime() + 2 * 60 * 60 * 1000), // 2 hours later
      room: 'Salle 101',
      title: 'Cours de Mathématiques',
    },
  });

  const dayAfterTomorrow = new Date(tomorrow);
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

  await prisma.scheduleSession.create({
    data: {
      classGroupId: classGroup.id,
      subjectId: physicsSubject.id,
      teacherId: teacher.id,
      startAt: dayAfterTomorrow,
      endAt: new Date(dayAfterTomorrow.getTime() + 2 * 60 * 60 * 1000),
      room: 'Labo Physique',
      title: 'TP Physique',
    },
  });
  console.log('📅 Created schedule sessions');

  // Create Grades
  await prisma.grade.create({
    data: {
      studentId: student.id,
      subjectId: mathSubject.id,
      teacherId: teacher.id,
      value: 16.5,
      type: GradeType.EXAMEN,
      gradedAt: new Date('2026-01-15'),
      comment: 'Excellent travail',
    },
  });

  await prisma.grade.create({
    data: {
      studentId: student.id,
      subjectId: mathSubject.id,
      teacherId: teacher.id,
      value: 14.0,
      type: GradeType.DEVOIR,
      gradedAt: new Date('2026-01-20'),
      comment: 'Bon travail',
    },
  });

  await prisma.grade.create({
    data: {
      studentId: student.id,
      subjectId: physicsSubject.id,
      teacherId: teacher.id,
      value: 18.0,
      type: GradeType.TP,
      gradedAt: new Date('2026-01-18'),
      comment: 'Très bon TP',
    },
  });

  await prisma.grade.create({
    data: {
      studentId: student2.id,
      subjectId: mathSubject.id,
      teacherId: teacher.id,
      value: 12.0,
      type: GradeType.EXAMEN,
      gradedAt: new Date('2026-01-15'),
      comment: 'Peut mieux faire',
    },
  });
  console.log('📊 Created grades');

  console.log('✅ Seed completed successfully!');
  console.log('\n📋 Summary:');
  console.log('   - Admin: admin@school.local / admin123');
  console.log('   - Teacher: teacher@school.local / teacher123');
  console.log('   - Student 1: student@school.local / student123');
  console.log('   - Student 2: student2@school.local / student123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
