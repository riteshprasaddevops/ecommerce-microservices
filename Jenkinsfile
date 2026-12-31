
pipeline {
    agent any

    environment {
        AWS_REGION = 'us-west-2'
        AWS_ACCOUNT_ID = '765959262924'
        ECR_REGISTRY = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

        IMAGE_TAG = '1.0.0'
        GIT_BRANCH_NAME = 'develop'

        AWS_CLI_IMAGE = 'amazon/aws-cli:2.34.0'

        HELM_CHART_PATH = './ecommerce'
        HELM_CHART_NAME = 'ecommerce'
        HELM_ECR_REPOSITORY = 'ecommerce-helm'

        HELM_RELEASE_NAME = 'ecommerce-user'
        K8S_NAMESPACE = 'ecommerce'
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out source code...'
                checkout scm
            }
        }

        stage('Verify Project') {
            steps {
                echo 'Verifying microservices project...'

                sh '''
                    set -e

                    pwd
                    ls -la

                    echo "Checking Helm chart directory..."

                    test -f ecommerce/Chart.yaml
                    test -f ecommerce/values.yaml

                    echo "Project structure verified."
                '''
            }
        }

        stage('Build Information') {
            steps {
                echo 'E-commerce Microservices CI/CD Pipeline'
                echo "Build Number: ${BUILD_NUMBER}"
                echo "Git Branch: ${GIT_BRANCH_NAME}"
                echo "Workspace: ${WORKSPACE}"
            }
        }

        stage('Build Docker Images') {
            steps {
                echo 'Building all five microservice images...'

                sh '''
                    set -e

                    docker build -t ecommerce-user-service:${IMAGE_TAG} ./user-service
                    docker build -t ecommerce-auth-service:${IMAGE_TAG} ./auth-service
                    docker build -t ecommerce-product-service:${IMAGE_TAG} ./product-service
                    docker build -t ecommerce-order-service:${IMAGE_TAG} ./order-service
                    docker build -t ecommerce-payment-service:${IMAGE_TAG} ./payment-service
                '''
            }
        }

        stage('Verify Docker Images') {
            steps {
                echo 'Verifying Docker images...'

                sh '''
                    set -e

                    docker image inspect ecommerce-user-service:${IMAGE_TAG} > /dev/null
                    docker image inspect ecommerce-auth-service:${IMAGE_TAG} > /dev/null
                    docker image inspect ecommerce-product-service:${IMAGE_TAG} > /dev/null
                    docker image inspect ecommerce-order-service:${IMAGE_TAG} > /dev/null
                    docker image inspect ecommerce-payment-service:${IMAGE_TAG} > /dev/null

                    echo "All five Docker images verified successfully."
                '''
            }
        }

        stage('Trivy Security Scan') {
            steps {
                echo 'Scanning all Docker images for HIGH and CRITICAL vulnerabilities...'

                sh '''
                    set -e

                    for service in user auth product order payment
                    do
                        IMAGE="ecommerce-${service}-service:${IMAGE_TAG}"

                        echo "======================================"
                        echo "Scanning ${IMAGE}"
                        echo "======================================"

                        docker run --rm \
                          -v /var/run/docker.sock:/var/run/docker.sock \
                          aquasec/trivy:latest image \
                          --scanners vuln \
                          --severity HIGH,CRITICAL \
                          --exit-code 1 \
                          "$IMAGE"
                    done

                    echo "All five images passed Trivy security scanning."
                '''
            }
        }

        stage('Login to AWS ECR') {
            steps {
                echo 'Authenticating Jenkins with Amazon ECR...'

                withCredentials([
                    string(
                        credentialsId: 'aws-access-key-id',
                        variable: 'AWS_ACCESS_KEY_ID'
                    ),
                    string(
                        credentialsId: 'aws-secret-access-key',
                        variable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set +x
                        set -e

                        echo "Getting ECR authentication token..."

                        AWS_PASSWORD=$(docker run --rm \
                            -e AWS_ACCESS_KEY_ID \
                            -e AWS_SECRET_ACCESS_KEY \
                            -e AWS_DEFAULT_REGION="$AWS_REGION" \
                            "$AWS_CLI_IMAGE" \
                            --no-cli-pager \
                            ecr get-login-password \
                            --region "$AWS_REGION")

                        if [ -z "$AWS_PASSWORD" ]; then
                            echo "ERROR: AWS ECR password is empty."
                            exit 1
                        fi

                        echo "$AWS_PASSWORD" | docker login \
                            --username AWS \
                            --password-stdin \
                            "$ECR_REGISTRY"

                        unset AWS_PASSWORD

                        echo "Successfully logged in to Amazon ECR."
                    '''
                }
            }
        }

        stage('Tag and Push Images to ECR') {
            steps {
                echo 'Tagging and pushing all five images to Amazon ECR...'

                sh '''
                    set -e

                    for service in user auth product order payment
                    do
                        IMAGE="ecommerce-${service}-service"

                        LOCAL_IMAGE="${IMAGE}:${IMAGE_TAG}"
                        ECR_IMAGE="${ECR_REGISTRY}/${IMAGE}:${IMAGE_TAG}"

                        echo "======================================"
                        echo "Tagging ${LOCAL_IMAGE}"
                        echo "======================================"

                        docker tag "$LOCAL_IMAGE" "$ECR_IMAGE"

                        echo "Pushing ${ECR_IMAGE}"

                        docker push "$ECR_IMAGE"
                    done

                    echo "All five images pushed successfully."
                '''
            }
        }

        stage('Verify ECR Push') {
            steps {
                echo 'Verifying ECR image publishing...'

                withCredentials([
                    string(
                        credentialsId: 'aws-access-key-id',
                        variable: 'AWS_ACCESS_KEY_ID'
                    ),
                    string(
                        credentialsId: 'aws-secret-access-key',
                        variable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set +x
                        set -e

                        for service in user auth product order payment
                        do
                            REPOSITORY="ecommerce-${service}-service"

                            echo "Verifying ${REPOSITORY}..."

                            docker run --rm \
                                -e AWS_ACCESS_KEY_ID \
                                -e AWS_SECRET_ACCESS_KEY \
                                -e AWS_DEFAULT_REGION="$AWS_REGION" \
                                "$AWS_CLI_IMAGE" \
                                --no-cli-pager \
                                ecr describe-images \
                                --repository-name "$REPOSITORY" \
                                --image-ids imageTag="$IMAGE_TAG" \
                                --region "$AWS_REGION" \
                                > /dev/null
                        done

                        echo "All five images verified in Amazon ECR."
                    '''
                }
            }
        }

        stage('Validate and Package Helm Chart') {
            steps {
                echo 'Validating and packaging Helm chart...'

                sh '''
                    set -e

                    echo "Checking Helm version..."
                    helm version

                    echo "Linting Helm chart..."
                    helm lint "$HELM_CHART_PATH"

                    CHART_VERSION=$(awk '$1 == "version:" {print $2}' ecommerce/Chart.yaml)

                    if [ -z "$CHART_VERSION" ]; then
                        echo "ERROR: Helm chart version not found."
                        exit 1
                    fi

                    echo "Packaging Helm chart version: ${CHART_VERSION}"

                    helm package "$HELM_CHART_PATH" --destination .

                    test -f "${HELM_CHART_NAME}-${CHART_VERSION}.tgz"

                    echo "Helm chart packaged successfully."
                '''
            }
        }

        stage('Push Helm Chart to ECR') {
            steps {
                echo 'Publishing Helm chart to Amazon ECR OCI repository...'

                withCredentials([
                    string(
                        credentialsId: 'aws-access-key-id',
                        variable: 'AWS_ACCESS_KEY_ID'
                    ),
                    string(
                        credentialsId: 'aws-secret-access-key',
                        variable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set +x
                        set -e

                        CHART_VERSION=$(awk '$1 == "version:" {print $2}' ecommerce/Chart.yaml)

                        echo "Getting ECR authentication token..."

                        AWS_PASSWORD=$(docker run --rm \
                            -e AWS_ACCESS_KEY_ID \
                            -e AWS_SECRET_ACCESS_KEY \
                            -e AWS_DEFAULT_REGION="$AWS_REGION" \
                            "$AWS_CLI_IMAGE" \
                            --no-cli-pager \
                            ecr get-login-password \
                            --region "$AWS_REGION")

                        if [ -z "$AWS_PASSWORD" ]; then
                            echo "ERROR: AWS ECR password is empty."
                            exit 1
                        fi

                        echo "$AWS_PASSWORD" | helm registry login \
                            --username AWS \
                            --password-stdin \
                            "$ECR_REGISTRY"

                        unset AWS_PASSWORD

                        echo "Pushing Helm chart version ${CHART_VERSION}..."

                        helm push \
                            "${HELM_CHART_NAME}-${CHART_VERSION}.tgz" \
                            "oci://${ECR_REGISTRY}/${HELM_ECR_REPOSITORY}"

                        echo "Helm chart pushed successfully."
                    '''
                }
            }
        }

        stage('Verify Helm Chart in ECR') {
            steps {
                echo 'Verifying Helm chart publishing...'

                withCredentials([
                    string(
                        credentialsId: 'aws-access-key-id',
                        variable: 'AWS_ACCESS_KEY_ID'
                    ),
                    string(
                        credentialsId: 'aws-secret-access-key',
                        variable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set +x
                        set -e

                        CHART_VERSION=$(awk '$1 == "version:" {print $2}' ecommerce/Chart.yaml)

                        docker run --rm \
                            -e AWS_ACCESS_KEY_ID \
                            -e AWS_SECRET_ACCESS_KEY \
                            -e AWS_DEFAULT_REGION="$AWS_REGION" \
                            "$AWS_CLI_IMAGE" \
                            --no-cli-pager \
                            ecr describe-images \
                            --repository-name "${HELM_ECR_REPOSITORY}/${HELM_CHART_NAME}" \
                            --image-ids imageTag="$CHART_VERSION" \
                            --region "$AWS_REGION" \
                            > /dev/null

                        echo "Helm chart ${HELM_CHART_NAME}:${CHART_VERSION} verified in ECR."
                    '''
                }
            }
        }

        // CD STAGE 1: Refresh Kubernetes ECR image pull secret
        stage('Refresh Kubernetes ECR Secret') {
            steps {
                echo 'Refreshing Kubernetes ECR authentication secret...'

                withCredentials([
                    string(
                        credentialsId: 'aws-access-key-id',
                        variable: 'AWS_ACCESS_KEY_ID'
                    ),
                    string(
                        credentialsId: 'aws-secret-access-key',
                        variable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set +x
                        set -e

                        echo "Getting fresh ECR authentication token..."

                        ECR_PASSWORD=$(docker run --rm \
                            -e AWS_ACCESS_KEY_ID \
                            -e AWS_SECRET_ACCESS_KEY \
                            -e AWS_DEFAULT_REGION="$AWS_REGION" \
                            "$AWS_CLI_IMAGE" \
                            --no-cli-pager \
                            ecr get-login-password \
                            --region "$AWS_REGION")

                        if [ -z "$ECR_PASSWORD" ]; then
                            echo "ERROR: ECR authentication token is empty."
                            exit 1
                        fi

                        echo "Updating Kubernetes image pull secret..."

                        kubectl create secret docker-registry ecr-registry-secret \
                            --namespace "$K8S_NAMESPACE" \
                            --docker-server="$ECR_REGISTRY" \
                            --docker-username=AWS \
                            --docker-password="$ECR_PASSWORD" \
                            --dry-run=client \
                            -o yaml | kubectl apply -f -

                        unset ECR_PASSWORD

                        echo "Kubernetes ECR secret refreshed successfully."
                    '''
                }
            }
        }

        // CD STAGE 2: Deploy Helm chart to Kubernetes
        stage('Deploy to Kubernetes') {
            steps {
                echo 'Deploying E-commerce microservices to Kubernetes...'

                withCredentials([
                    string(
                        credentialsId: 'aws-access-key-id',
                        variable: 'AWS_ACCESS_KEY_ID'
                    ),
                    string(
                        credentialsId: 'aws-secret-access-key',
                        variable: 'AWS_SECRET_ACCESS_KEY'
                    )
                ]) {
                    sh '''
                        set +x
                        set -e

                        CHART_VERSION=$(awk '$1 == "version:" {print $2}' ecommerce/Chart.yaml)

                        echo "Helm chart version: ${CHART_VERSION}"
                        echo "Kubernetes namespace: ${K8S_NAMESPACE}"
                        echo "Helm release: ${HELM_RELEASE_NAME}"

                        echo "Getting ECR authentication token..."

                        AWS_PASSWORD=$(docker run --rm \
                            -e AWS_ACCESS_KEY_ID \
                            -e AWS_SECRET_ACCESS_KEY \
                            -e AWS_DEFAULT_REGION="$AWS_REGION" \
                            "$AWS_CLI_IMAGE" \
                            --no-cli-pager \
                            ecr get-login-password \
                            --region "$AWS_REGION")

                        if [ -z "$AWS_PASSWORD" ]; then
                            echo "ERROR: AWS ECR password is empty."
                            exit 1
                        fi

                        echo "Logging Helm into Amazon ECR OCI..."

                        echo "$AWS_PASSWORD" | helm registry login \
                            --username AWS \
                            --password-stdin \
                            "$ECR_REGISTRY"

                        unset AWS_PASSWORD

                        echo "Deploying Helm chart to Kubernetes..."

                        helm upgrade --install "$HELM_RELEASE_NAME" \
                            "oci://${ECR_REGISTRY}/${HELM_ECR_REPOSITORY}/${HELM_CHART_NAME}" \
                            --version "$CHART_VERSION" \
                            --namespace "$K8S_NAMESPACE" \
                            --create-namespace \
                            --wait \
                            --timeout 5m

                        echo "Helm deployment completed successfully."
                    '''
                }
            }
        }

        // CD STAGE 3: Verify Kubernetes deployment
        stage('Verify Kubernetes Deployment') {
            steps {
                echo 'Verifying Kubernetes microservice deployments...'

                sh '''
                    set -e

                    echo "Checking rollout status of all five services..."

                    for service in user auth product order payment
                    do
                        DEPLOYMENT="ecommerce-user-${service}-service"

                        echo "======================================"
                        echo "Checking ${DEPLOYMENT}"
                        echo "======================================"

                        kubectl rollout status \
                            "deployment/${DEPLOYMENT}" \
                            --namespace "$K8S_NAMESPACE" \
                            --timeout=180s
                    done

                    echo "======================================"
                    echo "Kubernetes Deployments"
                    echo "======================================"

                    kubectl get deployments -n "$K8S_NAMESPACE"

                    echo "======================================"
                    echo "Kubernetes Pods"
                    echo "======================================"

                    kubectl get pods -n "$K8S_NAMESPACE"

                    echo "======================================"
                    echo "Helm Release Status"
                    echo "======================================"

                    helm status "$HELM_RELEASE_NAME" \
                        --namespace "$K8S_NAMESPACE"

                    echo "All five microservices deployed and verified successfully."
                '''
            }
        }
    }

    post {
        success {
            echo '''
            SUCCESS:

            CI:
            1. All five Docker images built successfully.
            2. All five images passed Trivy security scanning.
            3. All five Docker images pushed and verified in AWS ECR.
            4. Helm chart validated and packaged successfully.
            5. Helm chart pushed and verified in AWS ECR OCI.

            CD:
            6. Kubernetes ECR image pull secret refreshed.
            7. Helm chart deployed to Kubernetes.
            8. All five Kubernetes deployments verified successfully.
            '''
        }

        failure {
            echo 'FAILURE: Pipeline failed. Check Console Output for details.'
        }

        always {
            echo 'E-commerce Microservices CI/CD Pipeline execution completed.'
        }
    }
}
