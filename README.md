# Leave Management System

A serverless leave management application with a Next.js frontend and an AWS CDK / Lambda backend for submitting, approving, rejecting, and cancelling employee leave requests.

## Project Structure

This repository is a monorepo with two independent projects:

```
leave-management/
├── leave-frontend/      # Next.js web application
└── leave-management/    # AWS CDK backend (API + Lambda functions)
```

## Tech Stack

**Frontend** (`leave-frontend/`)
- [Next.js](https://nextjs.org) 16 (App Router) + React 19
- TypeScript
- [TanStack React Query](https://tanstack.com/query) for data fetching
- Axios for API calls
- Tailwind CSS
- react-hot-toast for notifications
- Jest + React Testing Library for tests

**Backend** (`leave-management/`)
- [AWS CDK](https://aws.amazon.com/cdk/) (TypeScript) for infrastructure as code
- AWS Lambda (Node.js 22, ARM64) for compute
- Amazon API Gateway (REST API)
- Amazon DynamoDB for storage
- Zod for request validation
- Jest for unit tests

## Architecture

The backend provisions:
- A DynamoDB table (`PK` / `SK` composite key) to store leave records
- Six Lambda functions, one per operation: create, list, get, approve, reject, cancel
- A REST API exposed via API Gateway under `/v1/leaves`

### API Endpoints

| Method | Path                          | Description              |
|--------|-------------------------------|---------------------------|
| POST   | `/v1/leaves`                  | Create a leave request    |
| GET    | `/v1/leaves`                  | List leave requests       |
| GET    | `/v1/leaves/{id}`              | Get a single leave request|
| PATCH  | `/v1/leaves/{id}/approve`      | Approve a leave request   |
| PATCH  | `/v1/leaves/{id}/reject`       | Reject a leave request    |
| PATCH  | `/v1/leaves/{id}/cancel`       | Cancel a leave request    |

## Getting Started

### Prerequisites
- Node.js 18+
- npm
- AWS account and credentials configured (for deploying the backend)
- AWS CDK CLI (`npm install -g aws-cdk`)

### Backend Setup

```bash
cd leave-management
npm install

# Compile TypeScript
npm run build

# Run unit tests
npm run test

# Deploy to your default AWS account/region
npx cdk deploy
```

Other useful CDK commands:
- `npm run watch` — watch for changes and recompile
- `npx cdk diff` — compare the deployed stack with the current state
- `npx cdk synth` — emit the synthesized CloudFormation template

### Frontend Setup

```bash
cd leave-frontend
npm install

# Point the frontend at your deployed API (e.g. in .env.local)
# NEXT_PUBLIC_API_URL=https://<your-api-id>.execute-api.<region>.amazonaws.com/<stage>

npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

Other scripts:
- `npm run build` — production build
- `npm run start` — start the production server
- `npm run lint` — run ESLint
- `npm run test` — run Jest tests

## Testing

Both projects use Jest.
- Backend: `cd leave-management && npm test` — covers CDK stack synthesis and each Lambda handler (create, get, list, approve, reject, cancel)
- Frontend: `cd leave-frontend && npm run test` — covers UI components

## License

No license specified.
