import { getFirestore } from 'firebase-admin/firestore';

const db = getFirestore();

export interface AcademicContext {
  currentCourses: string[];
  academicLevel: string;
  major: string;
  gpa?: number;
  creditsCompleted?: number;
  expectedGraduation?: Date;
}

export async function getAcademicContext(studentId: string): Promise<AcademicContext | null> {
  try {
    const studentDoc = await db.collection('students').doc(studentId).get();
    
    if (!studentDoc.exists) {
      return null;
    }

    const data = studentDoc.data()!;
    
    return {
      currentCourses: data.currentCourses || [],
      academicLevel: data.academicLevel || 'undergraduate',
      major: data.major || 'undeclared',
      gpa: data.gpa,
      creditsCompleted: data.creditsCompleted,
      expectedGraduation: data.expectedGraduation?.toDate(),
    };
  } catch (error) {
    console.error('Error getting academic context:', error);
    return null;
  }
}

export async function getStudentProfile(studentId: string): Promise<any> {
  try {
    const studentDoc = await db.collection('students').doc(studentId).get();
    
    if (!studentDoc.exists) {
      return null;
    }

    return {
      id: studentDoc.id,
      ...studentDoc.data(),
    };
  } catch (error) {
    console.error('Error getting student profile:', error);
    return null;
  }
}

export async function updateStudentProfile(studentId: string, updates: any): Promise<void> {
  try {
    await db.collection('students').doc(studentId).update({
      ...updates,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating student profile:', error);
    throw error;
  }
}
