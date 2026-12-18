pipeline {
    agent any

    environment {
        NODE_HOME = 'C:\\Program Files\\nodejs'
        PATH = "${env.PATH};${NODE_HOME}"
    }

    stages {
        stage('Verify Environment') {
            steps {
                echo 'Verifying Env Setup'
                bat 'node -v'
                bat 'npm -v'
                bat 'git --version'
            }
        }
        stage ('Checkout Code') {
            steps {
                echo 'Checking out code from Github...'
                checkout([
                    $class: 'GitSCM',
                    branches: [[name: '*/main']],
                    userRemoteConfigs: [[
                        url: 'https://github.com/Estou-maker/Stage_automatisation_G31.git',
                        credentialsId: 'autog31'
                    ]]
                ])
            }
        }
        stage ('Install Dependencies') {
            steps {
                echo 'Installing Project Dependencies'
                bat 'npm install'
            }
        }
        stage ('Create Reports Directories') {
            steps {
                bat '''
                if not exist "cypress\\reports\\.json" mkdir "cypress\\reports\\.json"
                if not exist "cypress\\reports\\html_reports" mkdir "cypress\\reports\\html_reports"
                '''
            }
        }

        stage('Run Cypress Tests') {
            steps {
                echo 'Running Cypress tests in headless mode'
                bat 'npx cypress run --headless --browser electron'
            }
        }
    }
}