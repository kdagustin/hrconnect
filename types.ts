export enum Category {
  SYLLABUS = 'Syllabus',
  FACULTY_LOADING = 'Faculty Loading',
  CLASS_SCHEDULES = 'Class Schedules'
}

export interface Folder {
  id: string;
  name: string;
  category: Category;
  description?: string;
}

export interface FileDocument {
  id: string;
  folderId: string;
  name: string;
  type: 'pdf' | 'docx' | 'xlsx' | 'img';
  dateModified: string;
  size: string;
}
