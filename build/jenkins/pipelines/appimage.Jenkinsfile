/* Copyright (C) 2025 Wildfire Games.
 * This file is part of 0 A.D.
 *
 * 0 A.D. is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 2 of the License, or
 * (at your option) any later version.
 *
 * 0 A.D. is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with 0 A.D.  If not, see <http://www.gnu.org/licenses/>.
 */

// This pipeline is used to generate an AppImage using artifacts from bundles pipeline

pipeline {
    agent none

    options {
        // Archive the AppImage for public download; keep only the latest one.
        buildDiscarder logRotator(artifactNumToKeepStr: '1')
    }

    parameters {
        string(name: 'BUNDLE_VERSION', defaultValue: '0.28.0dev', description: 'Bundle Version')
    }

    stages {
        stage('Docker Setup') {
            agent {
                node {
                    label 'LinuxAgent'
                    customWorkspace 'workspace/appimage'
                }
            }
            steps {
                sh 'docker build -t debian-12 -f build/jenkins/dockerfiles/debian-12.Dockerfile .'
            }
        }

        stage('Build AppImage') {
            agent {
                dockerfile {
                    label 'LinuxAgent'
                    customWorkspace 'workspace/appimage'
                    dir 'build/jenkins/dockerfiles'
                    filename 'debian-12-appimage.Dockerfile'
                    // Prevent Jenkins from running commands with the UID of the host's jenkins user
                    // https://stackoverflow.com/a/42822143
                    args '-u root'
                }
            }

            steps {
                copyArtifacts(
                    projectName: '0ad-bundles',
                    target: 'appimage-build',
                    flatten: true,
                    filter: "0ad-${params.BUNDLE_VERSION}-unix-*.tar.gz",
                    selector: lastWithArtifacts()
                )
                untar(dir: 'appimage-build', file: "appimage-build/0ad-${params.BUNDLE_VERSION}-unix-build.tar.gz", keepPermissions: true)
                untar(dir: 'appimage-build', file: "appimage-build/0ad-${params.BUNDLE_VERSION}-unix-data.tar.gz", keepPermissions: true)

                sh "source/tools/dist/build-appimage.sh --version ${params.BUNDLE_VERSION} --workspace appimage-build/0ad-${params.BUNDLE_VERSION}"

                withCredentials([sshUserPrivateKey(credentialsId: 'minisign-releases-key', keyFileVariable: 'MINISIGN_KEY', passphraseVariable: 'MINISIGN_PASS')]) {
                    sh 'echo ${MINISIGN_PASS} | minisign -s ${MINISIGN_KEY} -Sm *.AppImage'
                }
                sh 'for file in *.AppImage; do md5sum "${file}" > "${file}".md5sum; done'
                sh 'for file in *.AppImage; do sha1sum "${file}" > "${file}".sha1sum; done'
            }

            post {
                success {
                    archiveArtifacts '*.AppImage,*.minisig,*.md5sum,*.sha1sum'
                }
                cleanup {
                    sh 'rm -Rf appimage-build'
                }
            }
        }
    }
}
