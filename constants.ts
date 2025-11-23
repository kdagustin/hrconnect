import { Category, FileDocument, Folder } from './types';

// 1. Define Folders
export const FOLDERS: Folder[] = [
  // Class Schedule Folders (Organized by Year Level)
  { id: 'sched-1', name: '1st Year', category: Category.CLASS_SCHEDULES, description: 'Freshmen schedules' },
  { id: 'sched-2', name: '2nd Year', category: Category.CLASS_SCHEDULES, description: 'Sophomore schedules' },
  { id: 'sched-3', name: '3rd Year', category: Category.CLASS_SCHEDULES, description: 'Junior schedules' },
  { id: 'sched-4', name: '4th Year', category: Category.CLASS_SCHEDULES, description: 'Senior schedules' },

  // Faculty Loading Folders (Organized by Semester)
  { id: 'load-1', name: '1st Semester', category: Category.FACULTY_LOADING, description: 'Loading distribution' },
  { id: 'load-2', name: '2nd Semester', category: Category.FACULTY_LOADING, description: 'Loading distribution' },

  // Syllabus Folders (Organized by Major)
  { id: 'syl-1', name: 'BSBA HRM', category: Category.SYLLABUS, description: 'Human Resource Management' },
  { id: 'syl-2', name: 'BSBA FM', category: Category.SYLLABUS, description: 'Financial Management' },
];

// 2. Define Files
export const FILES: FileDocument[] = [
  // --- CLASS SCHEDULES ---
  // 1st Year
  { id: 'f-sched-1-1', folderId: 'sched-1', name: 'BSBA 1C HRM', type: 'pdf', dateModified: '2024-01-15', size: '450 KB' },
  { id: 'f-sched-1-2', folderId: 'sched-1', name: 'BSBA 1D HRM', type: 'pdf', dateModified: '2024-01-15', size: '455 KB' },
  
  // 2nd Year
  { id: 'f-sched-2-1', folderId: 'sched-2', name: 'BSBA 2C HRM', type: 'pdf', dateModified: '2024-01-16', size: '460 KB' },
  { id: 'f-sched-2-2', folderId: 'sched-2', name: 'BSBA 2D HRM', type: 'pdf', dateModified: '2024-01-16', size: '465 KB' },

  // 3rd Year
  { id: 'f-sched-3-1', folderId: 'sched-3', name: 'BSBA 3C HRM', type: 'pdf', dateModified: '2024-01-17', size: '470 KB' },
  { id: 'f-sched-3-2', folderId: 'sched-3', name: 'BSBA 3D HRM', type: 'pdf', dateModified: '2024-01-17', size: '475 KB' },

  // 4th Year
  { id: 'f-sched-4-1', folderId: 'sched-4', name: 'BSBA 4C HRM', type: 'pdf', dateModified: '2024-01-18', size: '480 KB' },
  { id: 'f-sched-4-2', folderId: 'sched-4', name: 'BSBA 4D HRM', type: 'pdf', dateModified: '2024-01-18', size: '485 KB' },


  // --- FACULTY LOADING ---
  // 1st Semester
  { id: 'f-load-1-1', folderId: 'load-1', name: 'Racquel Mallare 1st Sem', type: 'xlsx', dateModified: '2023-08-10', size: '28 KB' },
  { id: 'f-load-1-2', folderId: 'load-1', name: 'Rowena Abat 1st Sem', type: 'xlsx', dateModified: '2023-08-10', size: '30 KB' },

  // 2nd Semester
  { id: 'f-load-2-1', folderId: 'load-2', name: 'Racquel Mallare 2nd Sem', type: 'xlsx', dateModified: '2024-01-10', size: '29 KB' },
  { id: 'f-load-2-2', folderId: 'load-2', name: 'Rowena Abat 2nd Sem', type: 'xlsx', dateModified: '2024-01-10', size: '31 KB' },


  // --- SYLLABUS ---
  // BSBA HRM
  { id: 'f-syl-1-1', folderId: 'syl-1', name: 'Syllabus 1', type: 'docx', dateModified: '2023-07-01', size: '1.5 MB' },
  { id: 'f-syl-1-2', folderId: 'syl-1', name: 'Syllabus 2', type: 'docx', dateModified: '2023-07-01', size: '1.4 MB' },

  // BSBA FM
  { id: 'f-syl-2-1', folderId: 'syl-2', name: 'Syllabus 3', type: 'docx', dateModified: '2023-07-05', size: '1.6 MB' },
  { id: 'f-syl-2-2', folderId: 'syl-2', name: 'Syllabus 4', type: 'docx', dateModified: '2023-07-05', size: '1.2 MB' },
];