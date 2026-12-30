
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
    }

    post {
        success {
            echo 'Pipeline completed successfully!'
        }

        failure {
            echo 'Pipeline failed. Check the console output.'
        }
    }
}
