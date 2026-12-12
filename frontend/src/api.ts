export interface Job {
  id: number;
  customerName: string;
  material: string;
  createdDate: string;
  designJson: string | null;
  quotedTotal: number | null;
}

export type NewJob = Pick<Job, 'customerName' | 'material'>;

async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    const reasons = problem?.errors ? Object.values(problem.errors).flat().join(' ') : '';
    throw new Error(reasons || `Request failed (${response.status})`);
  }
  return response.json();
}

export const getJobs = () => request<Job[]>('/api/jobs');
export const getJob = (id: number) => request<Job>(`/api/jobs/${id}`);
export const createJob = (job: NewJob) => request<Job>('/api/jobs', 'POST', job);
export const updateJob = (job: Job) => request<Job>(`/api/jobs/${job.id}`, 'PUT', job);

export type Shape = 'Rectangle' | 'L' | 'U';
export type Dimension = 'lengthA' | 'lengthB' | 'lengthC' | 'depthA' | 'depthB' | 'depthC';

export type CornerStyle = 'Rounded' | 'Clipped';
export type Cutout = 'undermountSinks' | 'dropInSinks' | 'cooktops' | 'faucetHoles';

export type CounterDesign = Record<Dimension | Cutout, number> & {
  shape: Shape;
  material: string;
  edgeProfile: string;
  finishedEdges: number[];
  backsplashEdges: number[];
  corners: { index: number; style: CornerStyle }[];
};

export interface Point { x: number; y: number }
export interface QuoteLine { label: string; quantity: number; unit: string; rate: number; amount: number }
export interface Quote { lines: QuoteLine[]; total: number; areaSqFt: number; outline: Point[]; warnings: string[] }

export const getQuote = (design: CounterDesign) => request<Quote>('/api/quote', 'POST', design);

export const saveDesign = (id: number, design: CounterDesign) => request<Job>(`/api/jobs/${id}/design`, 'PUT', design);
