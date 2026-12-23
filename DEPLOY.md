# Deploying

The app runs on Google Cloud Run and on the Toto GKE cluster, from one Docker image in Artifact Registry. GitHub Actions builds and deploys it:

| Workflow | Runs on a push to | Deploys with the GitHub environment |
|---|---|---|
| `release-dev.yml` | `feature/**`, `dev` | `dev` |
| `release-prod.yml` | `release/**`, `main` | `prod` |

Both call `deploy.yml`, which:

1. builds the image and pushes it as `<region>-docker.pkg.dev/<project>/<app>/<app>:<version>-<short sha>`. Each commit gets its own tag, so there is no tag to overwrite. If the image of the commit already exists (a re-run), it skips the build and only redeploys.
2. deploys the Cloud Run service `<app>`.
3. sets the image of the GKE Deployment `<app>` in the environment's namespace and waits for the rollout.

The app name and version come from `package.json`. One deploy runs at a time per environment: a second push waits for the first.

## One-time setup

The Google Cloud, GitHub and GKE setup is Terraform, in the three files of `terraform/`. Each file's header says where to copy it. First rename the placeholders in them:

- `toto-react-xxx`: the app's name, the `name` in `package.json`. The image, the Cloud Run service and the GKE Deployment are all named after it.
- `xxx`: the app's subdomain. The app is served on `xxx.dev.dr.<domain>` (dev) and `xxx.dr.<domain>` (prod).
- `local.toto_react_xxx_repo` in the toto-terra file: the app's GitHub repository.

Replace `toto-react-xxx` and `toto_react_xxx` before the bare `xxx`, or the app's name gets the subdomain in it. `XXX` in descriptions is free text.

| File | Copy to | Creates |
|---|---|---|
| `toto-react-xxx.toto-terra.tf` | `toto-terra/<app>.tf` | In each toto project (dev and prod): the Artifact Registry repository, readable by the GKE nodes; the GitHub environment `dev` or `prod` with its secrets and variables (table below); and, in a section you can remove, the service account Cloud Run runs the app as. |
| `toto-react-xxx.toto-terra-gke.cluster.tf` | `toto-terra-gke/cluster/<app>-hostname.tf` | The app's hostname: DNS record, managed certificate, certificate map entry. |
| `toto-react-xxx.toto-terra-gke.workloads.tf` | `toto-terra-gke/workloads/<app>.tf` | In the `dev` and `prod` namespaces: the Deployment, its Service, the HTTPRoute on `/` of the app's hostname, and the load balancer health check on `/api/health`. |

The GitHub environments the toto-terra file creates:

| Kind | Name | Value |
|---|---|---|
| Secret | `CICD_SERVICE_ACCOUNT` | The JSON key of the toto-cicd service account. |
| Secret | `GCP_PID` | The Google Cloud project ID. |
| Secret | `SERVICE_ACCOUNT` | The email of the service account Cloud Run runs the app as. |
| Variable | `AUTH_API_ENDPOINT` | The base URL of toto-ms-auth. |
| Variable | `APE_TASKS_API_ENDPOINT` | The base URL of ape-tasks: the dashboard calls `GET <base>/tasks` and the New coding task page calls `GET <base>/github/...`, so it must include the `/apetasks` prefix if the gateway routes by it. |
| Variable | `GOOGLE_CLIENT_ID` | The OAuth client ID. |
| Variable | `GKE_PROJECT_ID`, `GKE_CLUSTER_NAME`, `GKE_CLUSTER_LOCATION` | The GKE cluster to deploy to. |
| Variable | `GKE_NAMESPACE` | The environment's namespace: `dev` or `prod`. |

Then, by hand: add the app's URLs (the GKE hostnames, and the Cloud Run URLs) to the authorized JavaScript origins of the Google OAuth client.

### First deploy

The workloads file creates the Deployment with the image tag you give it, so the image must exist first. And CI can only update a Deployment that exists. So the first time, in this order:

1. Apply `toto-terra`, for dev and for prod.
2. Apply `toto-terra-gke/cluster`. The certificate can take a while to become active.
3. Push to `dev`. CI builds and pushes the image and deploys to Cloud Run. The "Deploy to GKE" step fails: the Deployment does not exist yet. That is expected.
4. Set `TF_VAR_toto_react_xxx_image_tag` to the tag CI pushed (`<version>-<short sha>`, e.g. `{"dev":"0.1.0-1a2b3c4","prod":"0.1.0-1a2b3c4"}`) and apply `toto-terra-gke/workloads`. For prod, push the image first the same way, from `main`.
5. Re-run the failed job. From now on CI deploys every image, and Terraform no longer touches it.

### Only one of Cloud Run or GKE

- **Not on Cloud Run:** remove the "Deploy to Cloud Run" step of `deploy.yml`, and section 3 of the toto-terra file.
- **Not on GKE:** remove the "Get GKE credentials" and "Deploy to GKE" steps of `deploy.yml`, the GKE variables in the toto-terra file, and don't copy the two toto-terra-gke files.

To deploy in another region, change `REGION` at the top of `deploy.yml`, and the image path in the workloads file.

## Configuration

`NEXT_PUBLIC_*` values are inlined into the browser bundle when the image is built, so they are Docker build args (see `Dockerfile`), not runtime variables. Anything passed this way can be read by anyone using the app: **never pass a secret as a `NEXT_PUBLIC_*` value.** A secret the app needs on the server goes in Cloud Run (`--set-secrets` with Secret Manager) and is read only in server code. The template sets up no server-side secrets on GKE.

When you add an API to `config/endpoints.ts`, add its variable in three places: a build arg and `ENV` line in `Dockerfile`, a `--build-arg` in `deploy.yml`, and a `github_actions_environment_variable` in the toto-terra file.

## Build the image locally

```sh
docker build --build-arg AUTH_API_ENDPOINT=... --build-arg APE_TASKS_API_ENDPOINT=... --build-arg GOOGLE_CLIENT_ID=... -t my-app .
docker run -p 8080:8080 my-app
```
