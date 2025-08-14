import { NextResponse } from 'next/server';

export async function GET() {
  const providers = {
    github: !!(process.env.GITHUB_ID && process.env.GITHUB_SECRET),
    okta: !!(
      process.env.OKTA_CLIENT_ID &&
      process.env.OKTA_CLIENT_SECRET &&
      process.env.OKTA_ISSUER
    ),
  };

  return NextResponse.json(providers);
}
