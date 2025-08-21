import axiosClient from '../api/axiosClient';

// --- Type Definitions ---
export interface Job {
  _id: string;
  title: string;
  status: 'Open' | 'Closed' | 'Archived';
  applicantCount: number;
  createdBy: { _id: string; fullName: string; };
  createdAt: string;
}

export interface JobFormData {
  title: string;
  department: string;
  location: string;
  jobType: 'Full-time' | 'Part-time' | 'Internship' | 'Contract';
  reportingTo?: string;
  description: string;
  benefits?: string;
  status: 'Open' | 'Closed' | 'Archived';
}

export type ApplicantStatus = 'Applied' | 'Screening' | 'Interview' | 'Offered' | 'Hired' | 'Rejected';

export interface JobApplicant {
    _id: string;
    fullName: string;
    email: string;
    phone: string;
    resume: string;
    coverLetter?: string;
    status: ApplicantStatus;
    createdAt: string;
}

export interface JobDetail extends JobFormData {
    _id: string;
    slug: string;
    createdBy: { _id: string; fullName: string; email: string; };
    applicants: JobApplicant[];
    createdAt: string;
    updatedAt: string;
}


const API_URL = '/api/jobs';
const CANDIDATE_API_URL = '/api/candidates';


// --- API Functions ---
export const getAllJobs = async (): Promise<Job[]> => {
  const response = await axiosClient.get(API_URL);
  return response.data;
};

export const createJob = async (jobData: JobFormData): Promise<Job> => {
  const response = await axiosClient.post(API_URL, jobData);
  return response.data;
};

export const getJobById = async (jobId: string): Promise<JobDetail> => {
  const response = await axiosClient.get(`${API_URL}/${jobId}`);
  return response.data;
};

// --- FIX: Added the missing updateJob function ---
export const updateJob = async (jobId: string, jobData: Partial<JobFormData>): Promise<Job> => {
  const response = await axiosClient.put(`${API_URL}/${jobId}`, jobData);
  return response.data;
};

// --- FIX: Added the missing deleteJob function ---
export const deleteJob = async (jobId: string): Promise<void> => {
  await axiosClient.delete(`${API_URL}/${jobId}`);
};

// This function sends a request to the backend to update an applicant's status.
export const updateApplicantStatus = async (applicantId: string, status: ApplicantStatus): Promise<JobApplicant> => {
  const response = await axiosClient.put(`${CANDIDATE_API_URL}/${applicantId}/status`, { status });
  return response.data;
};
