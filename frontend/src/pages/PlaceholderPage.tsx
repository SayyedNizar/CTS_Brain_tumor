import { useLocation, useNavigate } from "react-router-dom";

export function PlaceholderPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const pageName =
    location.pathname
      .replace("/", "")
      .replace("-", " ");

  return (
    <div className="dashboard-layout">

      <main
        style={{
          flex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f7f9fc",
        }}
      >

        <div
          style={{
            textAlign: "center",
            padding: "40px",
          }}
        >

          <h1
            style={{
              color: "#10244b",
              textTransform: "capitalize",
            }}
          >
            {pageName}
          </h1>

          <p
            style={{
              color: "#718096",
            }}
          >
            This page will be implemented next.
          </p>

          <button
            onClick={() => navigate("/dashboard")}
            style={{
              marginTop: "15px",
              padding: "10px 16px",
              border: "none",
              borderRadius: "5px",
              background: "#155dcc",
              color: "white",
              cursor: "pointer",
            }}
          >
            Back to Dashboard
          </button>

        </div>

      </main>

    </div>
  );
}