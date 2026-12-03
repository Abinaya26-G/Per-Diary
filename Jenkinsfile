
pipeline {
    agent any

    environment {
        EC2_HOST = "16.170.158.81"
        REMOTE_DIR = "/home/ec2-user/app"
    }

    stages {

        stage('Checkout Code') {
            steps {
                git branch: 'main',
                    url: 'https://github.com/Abinaya26-G/Per-Diary.git'
            }
        }

        stage('Install Dependencies') {
            steps {
                echo 'Installing dependencies...'
                bat 'npm install'
            }
        }

        stage('Build Application') {
            steps {
                echo 'Building application...'
                bat 'npm run build'
            }
        }

        stage('Verify Build') {
            steps {
                bat 'dir dist'
            }
        }

        stage('Deploy to EC2') {
            steps {
                echo 'Deploying application to EC2...'

                bat '''
                "C:\\Program Files\\Git\\bin\\bash.exe" -lc "scp -i /c/ssh/jenkins-ec2-key.pem -o StrictHostKeyChecking=no -r dist/* ec2-user@16.170.158.81:/home/ec2-user/app/"
                '''
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Deployment completed!'
        }

        failure {
            echo 'FAILURE: Check Jenkins console logs.'
        }
    }
}
