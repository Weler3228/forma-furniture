FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Forma.Api/Forma.Api.csproj Forma.Api/
RUN dotnet restore Forma.Api/Forma.Api.csproj
COPY Forma.Api/ Forma.Api/
RUN dotnet publish Forma.Api/Forma.Api.csproj -c Release --no-restore -o /out -p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_ENVIRONMENT=Production \
    PORT=10000
COPY --from=build /out/ ./
USER $APP_UID
EXPOSE 10000
ENTRYPOINT ["dotnet", "Forma.Api.dll"]
