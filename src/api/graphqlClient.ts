import {Amplify} from 'aws-amplify';
import {generateClient} from 'aws-amplify/api';

import {amplifyConfig} from './amplifyConfig';

type GraphQLRequest<TVariables> = {
  query: string;
  variables?: TVariables;
  authMode?: 'apiKey' | 'userPool' | 'iam' | 'oidc' | 'lambda';
};

let configured = false;

const ensureConfigured = () => {
  if (configured) {
    return;
  }
  Amplify.configure(amplifyConfig);
  configured = true;
};

const client = generateClient();

export const query = async <T, TVariables = Record<string, unknown>>(
  options: GraphQLRequest<TVariables>,
): Promise<T> => {
  ensureConfigured();
  const response = await client.graphql({
    query: options.query,
    variables: options.variables,
    authMode: options.authMode,
  });
  return (response as {data: T}).data;
};
