using HMSApi.Helpers;
using HMSApi.Hubs;
using HMSApi.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddSignalR();

// CORS: allow React dev server locally AND deployed frontend on production.
var frontendUrl = Environment.GetEnvironmentVariable("FRONTEND_URL")
                  ?? "http://localhost:5173";

builder.Services.AddCors(options =>
{
    options.AddPolicy("ReactPolicy", policy =>
        policy
            .WithOrigins(
                "http://localhost:5173",
                "http://localhost:4173",
                frontendUrl
            )
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials());
});

// Register services for dependency injection
builder.Services.AddSingleton<EmailService>();
builder.Services.AddSingleton<SendGridEmailService>();
builder.Services.AddHostedService<ReminderBackgroundService>();
builder.Services.AddScoped<DoctorService>();
builder.Services.AddScoped<PatientService>();
builder.Services.AddScoped<AdminService>();
builder.Services.AddScoped<PharmacistService>();
builder.Services.AddScoped<ReceptionistService>();
builder.Services.AddScoped<MedicineService>();
builder.Services.AddScoped<SuperAdminService>();

var app = builder.Build();

app.UseCors("ReactPolicy");
app.MapControllers();
app.MapHub<AppointmentHub>("/hubs/appointments");

// Simple health check endpoint — used by Railway/Render uptime monitoring
app.MapGet("/health", () => Results.Ok(new { status = "healthy", timestamp = DateTime.UtcNow }));

// Railway and Render inject a PORT environment variable.
var port = Environment.GetEnvironmentVariable("PORT");
if (!string.IsNullOrEmpty(port))
    app.Urls.Add($"http://0.0.0.0:{port}");

app.Run();
