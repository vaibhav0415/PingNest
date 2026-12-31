import { Component, type ReactNode } from 'react';
import { Button, Card, ErrorText } from './ui';

/** Shows a message instead of a blank page when rendering fails. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <Card title="Something went wrong">
        <ErrorText>{this.state.error.message}</ErrorText>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </Card>
    );
  }
}
