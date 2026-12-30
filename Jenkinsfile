pipeline {
    agent any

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
    }

    post {
        success {
            echo 'All five Docker images built successfully!'
        }

        failure {
            echo 'Pipeline failed. Check the console output.'
        }
    }
}
