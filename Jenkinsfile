
pipeline {
    agent any

    environment {
        AWS_REGION = 'us-west-2'
        AWS_ACCOUNT_ID = '765959262924'
        ECR_REGISTRY = "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"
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
                sh 'pwd'
                sh 'ls -la'
            }
        }

        stage('Build Information') {
            steps {
                echo 'E-commerce Microservices CI Pipeline'
                echo 'Source code checkout completed successfully!'
            }
        }

        stage('Build Docker Images') {
            steps {
                echo 'Building all five microservice images...'

                sh '''
                    docker build -t ecommerce-user-service:1.0.0 ./user-service
                    docker build -t ecommerce-auth-service:1.0.0 ./auth-service
                    docker build -t ecommerce-product-service:1.0.0 ./product-service
                    docker build -t ecommerce-order-service:1.0.0 ./order-service
                    docker build -t ecommerce-payment-service:1.0.0 ./payment-service
                '''
            }
        }

        stage('Verify Docker Images') {
            steps {
                echo 'Verifying Docker images...'

                sh '''
                    docker image inspect ecommerce-user-service:1.0.0
                    docker image inspect ecommerce-auth-service:1.0.0
                    docker image inspect ecommerce-product-service:1.0.0
                    docker image inspect ecommerce-order-service:1.0.0
                    docker image inspect ecommerce-payment-service:1.0.0
                '''
            }
        }

        stage('Trivy Security Scan') {
            steps {
                echo 'Scanning all Docker images for HIGH and CRITICAL vulnerabilities...'

                sh '''
                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      aquasec/trivy:latest image \
                      --severity HIGH,CRITICAL \
                      --exit-code 1 \
                      ecommerce-user-service:1.0.0

                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      aquasec/trivy:latest image \
                      --severity HIGH,CRITICAL \
                      --exit-code 1 \
                      ecommerce-auth-service:1.0.0

                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      aquasec/trivy:latest image \
                      --severity HIGH,CRITICAL \
                      --exit-code 1 \
                      ecommerce-product-service:1.0.0

                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      aquasec/trivy:latest image \
                      --severity HIGH,CRITICAL \
                      --exit-code 1 \
                      ecommerce-order-service:1.0.0

                    docker run --rm \
                      -v /var/run/docker.sock:/var/run/docker.sock \
                      aquasec/trivy:latest image \
                      --severity HIGH,CRITICAL \
                      --exit-code 1 \
                      ecommerce-payment-service:1.0.0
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
                        set -o pipefail

                        docker run --rm \
                          -e AWS_ACCESS_KEY_ID \
                          -e AWS_SECRET_ACCESS_KEY \
                          amazon/aws-cli:2 \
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
    }

    post {
        success {
            echo 'Docker images built, verified, passed Trivy scan, and authenticated with AWS ECR!'
        }

        failure {
            echo 'Pipeline failed. Check the Console Output for details.'
        }
    }
}
