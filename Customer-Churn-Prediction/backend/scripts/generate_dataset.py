"""
Script to generate a realistic customer churn dataset (7,043 records)
modeling realistic telecommunication industry churn distributions.
"""

import os
import random
import numpy as np
import pandas as pd

def generate_telecom_churn_dataset(n_samples=7043, random_seed=42):
    np.random.seed(random_seed)
    random.seed(random_seed)

    customer_ids = [f"CUS-{10001 + i}" for i in range(n_samples)]
    genders = np.random.choice(["Male", "Female"], size=n_samples, p=[0.505, 0.495])
    senior_citizens = np.random.choice([0, 1], size=n_samples, p=[0.838, 0.162])
    partners = np.random.choice(["Yes", "No"], size=n_samples, p=[0.483, 0.517])
    
    # Dependents correlated with Partner
    dependents = []
    for p in partners:
        if p == "Yes":
            dependents.append(np.random.choice(["Yes", "No"], p=[0.51, 0.49]))
        else:
            dependents.append(np.random.choice(["Yes", "No"], p=[0.10, 0.90]))

    # Tenure distribution (mix of new, mid, and loyal customers)
    tenures = []
    for _ in range(n_samples):
        r = random.random()
        if r < 0.30:  # New customers
            tenures.append(random.randint(1, 12))
        elif r < 0.65:  # Mid tenure
            tenures.append(random.randint(13, 48))
        else:  # Long term loyal
            tenures.append(random.randint(49, 72))

    phone_services = np.random.choice(["Yes", "No"], size=n_samples, p=[0.903, 0.097])
    
    multiple_lines = []
    for ps in phone_services:
        if ps == "No":
            multiple_lines.append("No phone service")
        else:
            multiple_lines.append(np.random.choice(["No", "Yes"], p=[0.52, 0.48]))

    internet_services = np.random.choice(["Fiber optic", "DSL", "No"], size=n_samples, p=[0.44, 0.34, 0.22])

    online_securities = []
    online_backups = []
    device_protections = []
    tech_supports = []
    streaming_tvs = []
    streaming_movies = []

    for iserv in internet_services:
        if iserv == "No":
            online_securities.append("No internet service")
            online_backups.append("No internet service")
            device_protections.append("No internet service")
            tech_supports.append("No internet service")
            streaming_tvs.append("No internet service")
            streaming_movies.append("No internet service")
        else:
            online_securities.append(np.random.choice(["Yes", "No"], p=[0.38, 0.62]))
            online_backups.append(np.random.choice(["Yes", "No"], p=[0.44, 0.56]))
            device_protections.append(np.random.choice(["Yes", "No"], p=[0.44, 0.56]))
            tech_supports.append(np.random.choice(["Yes", "No"], p=[0.39, 0.61]))
            streaming_tvs.append(np.random.choice(["Yes", "No"], p=[0.49, 0.51]))
            streaming_movies.append(np.random.choice(["Yes", "No"], p=[0.50, 0.50]))

    # Contract distribution correlated with tenure
    contracts = []
    for t in tenures:
        if t < 12:
            contracts.append(np.random.choice(["Month-to-month", "One year", "Two year"], p=[0.88, 0.09, 0.03]))
        elif t < 36:
            contracts.append(np.random.choice(["Month-to-month", "One year", "Two year"], p=[0.55, 0.30, 0.15]))
        else:
            contracts.append(np.random.choice(["Month-to-month", "One year", "Two year"], p=[0.24, 0.34, 0.42]))

    paperless_billings = np.random.choice(["Yes", "No"], size=n_samples, p=[0.592, 0.408])

    payment_methods = []
    for c in contracts:
        if c == "Month-to-month":
            payment_methods.append(np.random.choice(
                ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"],
                p=[0.45, 0.25, 0.15, 0.15]
            ))
        else:
            payment_methods.append(np.random.choice(
                ["Electronic check", "Mailed check", "Bank transfer (automatic)", "Credit card (automatic)"],
                p=[0.18, 0.12, 0.35, 0.35]
            ))

    monthly_charges = []
    for i in range(n_samples):
        iserv = internet_services[i]
        ps = phone_services[i]
        ml = multiple_lines[i]
        base = 20.0
        if ps == "Yes":
            base += 5.0
        if ml == "Yes":
            base += 5.0
        if iserv == "DSL":
            base += 25.0
        elif iserv == "Fiber optic":
            base += 45.0

        addon_count = sum([
            1 if online_securities[i] == "Yes" else 0,
            1 if online_backups[i] == "Yes" else 0,
            1 if device_protections[i] == "Yes" else 0,
            1 if tech_supports[i] == "Yes" else 0,
            1 if streaming_tvs[i] == "Yes" else 0,
            1 if streaming_movies[i] == "Yes" else 0,
        ])
        charge = base + (addon_count * 5.0) + random.uniform(-3.5, 3.5)
        monthly_charges.append(round(max(18.25, charge), 2))

    total_charges = []
    for t, m in zip(tenures, monthly_charges):
        # tenure * monthly + minor noise
        tot = round(t * m + random.uniform(-10.0, 10.0), 2)
        total_charges.append(max(tot, m))

    # Realistic churn modeling (Logistic formula based on real Telco behavior patterns)
    churn = []
    for i in range(n_samples):
        score = -1.95  # baseline intercept aligned with real telecom ~26.5% rate

        # Contract effect
        if contracts[i] == "Month-to-month":
            score += 1.45
        elif contracts[i] == "Two year":
            score -= 1.35
        elif contracts[i] == "One year":
            score -= 0.65

        # Tenure effect
        t = tenures[i]
        if t <= 6:
            score += 1.10
        elif t <= 12:
            score += 0.50
        elif t > 48:
            score -= 0.95

        # Internet & Tech support
        if internet_services[i] == "Fiber optic":
            score += 0.65
        elif internet_services[i] == "No":
            score -= 0.70

        if tech_supports[i] == "No":
            score += 0.40
        elif tech_supports[i] == "Yes":
            score -= 0.45

        if online_securities[i] == "No":
            score += 0.35
        elif online_securities[i] == "Yes":
            score -= 0.40

        # Payment & Senior
        if payment_methods[i] == "Electronic check":
            score += 0.55
        if senior_citizens[i] == 1:
            score += 0.25
        if dependents[i] == "Yes":
            score -= 0.30

        # Monthly charges
        if monthly_charges[i] > 80:
            score += 0.35

        prob = 1.0 / (1.0 + np.exp(-score))
        churn.append("Yes" if random.random() < prob else "No")

    df = pd.DataFrame({
        "customer_id": customer_ids,
        "gender": genders,
        "senior_citizen": senior_citizens,
        "partner": partners,
        "dependents": dependents,
        "tenure": tenures,
        "phone_service": phone_services,
        "multiple_lines": multiple_lines,
        "internet_service": internet_services,
        "online_security": online_securities,
        "online_backup": online_backups,
        "device_protection": device_protections,
        "tech_support": tech_supports,
        "streaming_tv": streaming_tvs,
        "streaming_movies": streaming_movies,
        "contract": contracts,
        "paperless_billing": paperless_billings,
        "payment_method": payment_methods,
        "monthly_charges": monthly_charges,
        "total_charges": total_charges,
        "churn": churn
    })

    return df

if __name__ == "__main__":
    out_dir = os.path.join(os.path.dirname(__file__), "..", "data", "raw")
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "customer_churn.csv")
    df = generate_telecom_churn_dataset(7043)
    df.to_csv(out_path, index=False)
    churn_rate = (df["churn"] == "Yes").mean() * 100
    print(f"Generated {len(df)} records to {out_path}")
    print(f"Churn distribution: {churn_rate:.2f}% churned ({(df['churn'] == 'Yes').sum()} customers)")
