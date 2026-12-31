
FROM docker:cli AS docker-cli

FROM alpine/helm:latest AS helm-cli

FROM jenkins/jenkins:lts-jdk21

USER root

# Install Docker CLI
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker

# Install Helm CLI
COPY --from=helm-cli /usr/bin/helm /usr/local/bin/helm

USER jenkins
