
# Cloud Architecture

## Overview

This document describes the cloud services used in the Approove Lite architecture and the responsibilities of each service.

## Services

### Vercel
- Hosts the application.
- Runs application code and server-side functions.
- Handles application deployment.

### Neon
- Provides managed PostgreSQL database services.
- Stores application records and relational data.
- Manages database infrastructure.

### Cloudflare R2
- Provides object storage.
- Stores uploaded files and generated documents.

### Railway
- Provides a staging and application deployment environment.
- Supports testing before production deployment.

## High-Level Architecture

- Users interact with the application hosted on Vercel.
- The application uses Neon for database operations.
- The application uses Cloudflare R2 for file storage.
- Railway provides a separate environment for staging and testing.

## Important Notes

- Production and staging environments should remain isolated.
- Credentials and secrets must not be committed to the repository.
- Changes to production infrastructure require deliberate review and approval.
