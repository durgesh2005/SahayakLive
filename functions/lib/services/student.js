"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAcademicContext = getAcademicContext;
exports.getStudentProfile = getStudentProfile;
exports.updateStudentProfile = updateStudentProfile;
const firestore_1 = require("firebase-admin/firestore");
const db = (0, firestore_1.getFirestore)();
async function getAcademicContext(studentId) {
    var _a;
    try {
        const studentDoc = await db.collection('students').doc(studentId).get();
        if (!studentDoc.exists) {
            return null;
        }
        const data = studentDoc.data();
        return {
            currentCourses: data.currentCourses || [],
            academicLevel: data.academicLevel || 'undergraduate',
            major: data.major || 'undeclared',
            gpa: data.gpa,
            creditsCompleted: data.creditsCompleted,
            expectedGraduation: (_a = data.expectedGraduation) === null || _a === void 0 ? void 0 : _a.toDate(),
        };
    }
    catch (error) {
        console.error('Error getting academic context:', error);
        return null;
    }
}
async function getStudentProfile(studentId) {
    try {
        const studentDoc = await db.collection('students').doc(studentId).get();
        if (!studentDoc.exists) {
            return null;
        }
        return Object.assign({ id: studentDoc.id }, studentDoc.data());
    }
    catch (error) {
        console.error('Error getting student profile:', error);
        return null;
    }
}
async function updateStudentProfile(studentId, updates) {
    try {
        await db.collection('students').doc(studentId).update(Object.assign(Object.assign({}, updates), { updatedAt: new Date() }));
    }
    catch (error) {
        console.error('Error updating student profile:', error);
        throw error;
    }
}
//# sourceMappingURL=student.js.map