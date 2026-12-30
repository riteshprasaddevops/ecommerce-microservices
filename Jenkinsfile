pipeline {
    agent any

    environment {
        AWS_REGION = 'us-west-2'
        AWS_ACCOUNT_ID = '765959262924'
        ECR_REGISTRY = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
        IMAGE_TAG = '1.0.0'
        GIT_BRANCH_NAME = 'develop'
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
                    pwd
                    ls -la
                '''
            }
        }

        stage('Build Information') {
            steps {
                echo 'E-commerce Microservices CI Pipeline'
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

                    docker image inspect ecommerce-user-service:${IMAGE_TAG}
                    docker image inspect ecommerce-auth-service:${IMAGE_TAG}
                    docker image inspect ecommerce-product-service:${IMAGE_TAG}
                    docker image inspect ecommerce-order-service:${IMAGE_TAG}
                    docker image inspect ecommerce-payment-service:${IMAGE_TAG}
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
                        set -o pipefail

                        docker run --rm \
                          -e AWS_ACCESS_KEY_ID \
                          -e AWS_SECRET_ACCESS_KEY \
                          amazon/aws-cli:2 \
                          --no-cli-pager \
                          ecr get-login-password \
                          --region "$AWS_REGION" \
                        | docker login \
                          --username AWS \
                          --password-stdin \
                          "$ECR_REGISTRY"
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
                '''
            }
        }

        stage('Verify ECR Push') {
            steps {
                echo 'Verifying ECR push stage completion...'

                sh '''
                    set -e

                    echo "ECR Registry: ${ECR_REGISTRY}"
                    echo "Image Tag: ${IMAGE_TAG}"

                    echo "All five image push commands completed successfully."
                '''
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: All five Docker images built, verified, passed Trivy security scanning, and pushed to Amazon ECR!'
        }

        failure {
            echo 'FAILURE: Pipeline failed. Check the Console Output for details.'
        }

        always {
            echo 'E-commerce Microservices CI Pipeline execution completed.'
        }
    }
}
